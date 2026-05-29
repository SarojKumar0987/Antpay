<?php
namespace App\Http\Controllers\Auth\User;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Notification;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

use Illuminate\Notifications\DatabaseNotification;
use PHPUnit\Framework\Constraint\Count;

use function Laravel\Prompts\select;

// use Illuminate\Notifications\Notification;

class DashboardController extends Controller
{
    public function recentActivity()
    {

        $user = Auth::guard('user')->user();

        if (!$user) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        $notifications = $notifications = DB::table('notification')
    ->where('notifiable', 'user')
    ->whereNull('read_at')
    ->orderBy('created_at', 'desc')
    ->limit(5)
    ->get();
        return response()->json([
            'status'=>true,
            // 'unread_count' => $notifications->whereNull('read_at')->count(),
            'notifications' => $notifications
        ]);

        if(!$notifications){
             return response()->json([
            'status'=>false,
            'message' => 'Something went wrong'
        ]);
        }
    }


    public function leadsSummary(Request $request)
    {
        $user = Auth::user();

        // Validate input
        $request->validate([
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
        ]);

        // Parse dates
        $startDate = $request->start_date ? Carbon::parse($request->start_date)->startOfDay() : null;
        $endDate = $request->end_date ? Carbon::parse($request->end_date)->endOfDay() : null;

        // Build query
        $query = DB::table('leads')
            ->select(
                'product_categories.product_category',
                DB::raw('COUNT(leads.id) as total_leads')
            )
            ->join('product_categories', 'leads.product_category_id', '=', 'product_categories.id')
            ->where('leads.user_id', $user->id)
            ->groupBy('product_categories.product_category');

        // Apply date filters
        if ($startDate && $endDate) {
            $query->whereBetween('leads.created_at', [$startDate, $endDate]);
        }

        // Get results
        $data = $query->get();

        return response()->json([
            'status' => true,
            'message' => 'Leads summary fetched successfully.',
            'data' => $data,
        ]);
    }

    public function leadStatusPie(request $request){
        $user=Auth::user();
        $request->validate([
           'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
        ]);
    $startDate = $request->start_date ? Carbon::parse($request->start_date)->startOfDay() : null;
        $endDate = $request->end_date ? Carbon::parse($request->end_date)->endOfDay() : null;
        $query=DB::table('leads')
            ->select('application_status',DB::raw('count(*) as total') )
            ->where('user_id',$user->id)
            ->whereIn('application_status',[4, 5, 6]);
             if ($startDate && $endDate) {
            $query->whereBetween('created_at', [$startDate, $endDate]);
        }
           $leads = $query->groupBy('application_status')->get();



              $statusCounts = [
                    'Progress' => 0,
                    'approved' => 0,
                    'rejected' => 0
                ];
 foreach ($leads as $lead) {
        match ((int) $lead->application_status) {
            4 => $statusCounts['Progress'] = $lead->total,
            5 => $statusCounts['approved'] = $lead->total,
            6 => $statusCounts['rejected'] = $lead->total,
        };
    }

 return response()->json([
    'status'=>true,
    'data'=>$statusCounts]);

    }
public function leadsTrend(Request $request)
{
    $user = Auth::user();
    $range = $request->input('range', 'monthly');


    $labels = [];
    $submitted = [];
    $approved = [];
    $rejected = [];

    if ($range === 'weekly') {
        for ($i = 4; $i >= 0; $i--) {
            $weekStart = Carbon::now()->subWeeks($i)->startOfWeek();
            $weekEnd = Carbon::now()->subWeeks($i)->endOfWeek();
            $labels[] = $weekStart->format('d M') . ' - ' . $weekEnd->format('d M');

            $submitted[] = $this->countLeads($user->id, 3, $weekStart, $weekEnd);
            $approved[] = $this->countLeads($user->id, 5, $weekStart, $weekEnd);
            $rejected[] = $this->countLeads($user->id, 6, $weekStart, $weekEnd);
        }
    }

    if (in_array($range, ['monthly', 'quarterly', 'halfyear'])) {
        $months = match($range) {
            'quarterly' => 3,
            'halfyear' => 6,
            default => 6, // 'monthly'
        };

        for ($i = $months - 1; $i >= 0; $i--) {
            $monthStart = Carbon::now()->subMonths($i)->startOfMonth();
            $monthEnd = Carbon::now()->subMonths($i)->endOfMonth();
            $labels[] = $monthStart->format('M');

            $submitted[] = $this->countLeads($user->id, 3, $monthStart, $monthEnd);
            $approved[] = $this->countLeads($user->id, 5, $monthStart, $monthEnd);
            $rejected[] = $this->countLeads($user->id, 6, $monthStart, $monthEnd);
        }
    }

    if ($range === 'yearly') {
        $year = Carbon::now()->year;
        for ($month = 1; $month <= 12; $month++) {
            $monthStart = Carbon::create($year, $month, 1)->startOfMonth();
            $monthEnd = Carbon::create($year, $month, 1)->endOfMonth();
            $labels[] = $monthStart->format('M');

            $submitted[] = $this->countLeads($user->id, 3, $monthStart, $monthEnd);
            $approved[] = $this->countLeads($user->id, 5, $monthStart, $monthEnd);
            $rejected[] = $this->countLeads($user->id, 6, $monthStart, $monthEnd);
        }
    }

    return response()->json([
        'status' => true,
        'labels' => $labels,
        'submitted' => $submitted,
        'approved' => $approved,
        'rejected' => $rejected,
    ]);
}

// 🔄 Reusable method for counting leads
private function countLeads($userId, $status, $start, $end)
{
    return DB::table('leads')
        ->where('user_id', $userId)
        ->where('application_status', $status)
        ->whereBetween('created_at', [$start, $end])
        ->count();
}

public function commissionTrend(Request $request)
{
    $user = Auth::user();
       if ($user->buddy_type === '3') {
        return response()->json([
            'status' => false,
            'message' => 'Commission data not available for your role.',
            'labels' => [],
            'commission' => []
        ], 403);
    }
    $range = $request->input('range', 'monthly');

    $labels = [];
    $commission = [];

    if ($range === 'daily') {
        for ($i = 6; $i >= 0; $i--) {
            $date = Carbon::now()->subDays($i)->startOfDay();
            $end = $date->copy()->endOfDay();
            $labels[] = $date->format('d M');

            $commission[] = $this->getCommissionSum($user->id, $date, $end);
        }
    }

    if (in_array($range, ['monthly', 'quarterly', 'halfyear'])) {
        $months = match($range) {
            'quarterly' => 3,
            'halfyear' => 6,
            default => 6,
        };

        for ($i = $months - 1; $i >= 0; $i--) {
            $start = Carbon::now()->subMonths($i)->startOfMonth();
            $end = Carbon::now()->subMonths($i)->endOfMonth();
            $labels[] = $start->format('M');

            $commission[] = $this->getCommissionSum($user->id, $start, $end);
        }
    }

    if ($range === 'yearly') {
        $year = Carbon::now()->year;

        for ($month = 1; $month <= 12; $month++) {
            $start = Carbon::create($year, $month, 1)->startOfMonth();
            $end = $start->copy()->endOfMonth();
            $labels[] = $start->format('M');

            $commission[] = $this->getCommissionSum($user->id, $start, $end);
        }
    }

    return response()->json([
        'status' => true,
        'labels' => $labels,
        'commission' => $commission,
    ]);
}

private function getCommissionSum($userId, $start, $end)
{
    return DB::table('wallet_ledgers')
        ->where('user_id', $userId)
        ->where('transaction_type', '4') // Commission
        ->where('transaction_nature', '1') // Credit
        ->whereBetween('created_at', [$start, $end])
        ->sum('balance');
}
 }


