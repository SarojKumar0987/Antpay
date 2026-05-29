<?php

namespace App\Http\Controllers\Auth\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Leads;
use App\Models\WalletLedger;
use Illuminate\Support\Facades\Log;
use App\Traits\ApiResponse;
use Carbon\Carbon;
use Exception;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;


class AdminDashboardController extends Controller
{
    use ApiResponse;
public function recentActivity()
{
    $admin = Auth::guard('admin')->user();

    if (!$admin) {
        return response()->json(['message' => 'Unauthenticated.'], 401);
    }

    $notifications = DB::table('notification')
        ->where('notifiable', 'admin')
        ->whereNull('read_at')
        ->orderBy('created_at', 'desc')
        ->limit(5)
        ->get();

    if ($notifications->isEmpty()) {
        return response()->json([
            'status' => false,
            'message' => 'No notifications found.'
        ]);
    }

    return response()->json([
        'status' => true,
        'notifications' => $notifications
    ]);
}


    public function leadsTrending(Request $request)
    {
        try {
            $authUser = auth('admin')->user(); // Admin guard
            if (!$authUser) {
                return $this->unauthorizedResponse('Unauthorized access');
            }

            [$startDate, $endDate] = $this->getDateRange(
                $request->input('range'),
                $request->input('start_date'),
                $request->input('end_date')
            );

            $segments = $this->splitIntoSixSegments($startDate, $endDate);
            $rangeType = $request->input('range');

            $labels = [];
            $submitted = [];
            $approved = [];
            $rejected = [];
            $inProcess = [];

            foreach ($segments as $segment) {
                $query = Leads::query()
                    ->whereBetween('created_at', [$segment['start'], $segment['end']]);

                // Label formatting
                $labels[] = $rangeType === 'weekly'
                    ? $segment['start']->format('d M')
                    : $segment['start']->format('d M') . ' - ' . $segment['end']->format('d M');

                // Status-wise counts
                $submitted[]  = (clone $query)->where('application_status', 3)->count();
                $approved[]   = (clone $query)->where('application_status', 5)->count();
                $rejected[]   = (clone $query)->where('application_status', 6)->count();
                $inProcess[]  = (clone $query)->whereIn('application_status', [1, 2])->count();
            }

            return $this->okResponse([
                'labels'     => $labels,
                'submitted'  => $submitted,
                'approved'   => $approved,
                'rejected'   => $rejected,
                'in_process' => $inProcess,
            ], 'Lead trend data retrieved');
        } catch (Exception $e) {
            Log::error("AdminLeadsTrendError - Admin: " . optional($authUser)->id, [
                'error' => $e->getMessage()
            ]);
            return $this->serverErrorResponse('Failed to retrieve leads trend');
        }
    }

    public function leadListingData(Request $request)
    {
        try {
            $authUser = auth('admin')->user(); // Admin guard
            if (!$authUser) {
                return $this->unauthorizedResponse('Authentication required');
            }

            // Get date range
            [$startDate, $endDate] = $this->getDateRange(
                $request->input('range'),
                $request->input('start_date'),
                $request->input('end_date')
            );

            // No user filtering — admin sees all leads
            $query = Leads::query()
                ->whereBetween('created_at', [$startDate, $endDate]);

            // Lead stats
            $totalLeads     = (clone $query)->count();
            $leadsApproved  = (clone $query)->where('application_status', 5)->count();
            $leadsRejected  = (clone $query)->where('application_status', 6)->count();
            $leadsInProcess = (clone $query)->whereIn('application_status', [1, 2])->count();
            $leadsVerified  = (clone $query)->where('is_verified', true)->count();

            // Admin-wide earnings (no buddy_type condition)
            $walletQuery = WalletLedger::whereBetween('created_at', [$startDate, $endDate]);

            $commissionPaid = round((clone $walletQuery)->where('transaction_type', 4)->sum('balance'), 2);
            $totalEarnings  = round((clone $walletQuery)->whereIn('transaction_type', [3, 4])->sum('balance'), 2);

            $projectedLeads = max(0, $totalLeads - $leadsApproved - $leadsRejected);
            $projectedCommission = $totalLeads > 0
                ? round($projectedLeads * ($commissionPaid / $totalLeads), 2)
                : 0;

            return $this->okResponse([
                'total_leads'          => $totalLeads,
                'leads_approved'       => $leadsApproved,
                'leads_rejected'       => $leadsRejected,
                'leads_verified'       => $leadsVerified,
                'leads_process'        => $leadsInProcess,
                'commission_paid'      => $commissionPaid,
                'total_earnings'       => $totalEarnings,
                'projected_commission' => $projectedCommission,
            ], 'Admin lead summary retrieved');
        } catch (Exception $e) {
            Log::error("AdminLeadListingError - Admin: " . optional($authUser)->id, ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Failed to retrieve lead data');
        }
    }

    public function CommissionTotaling(Request $request)
    {
        try {
            $authUser = auth('admin')->user();
            if (!$authUser) {
                return $this->unauthorizedResponse('Authentication required');
            }

            [$startDate, $endDate] = $this->getDateRange(
                $request->input('range'),
                $request->input('start_date'),
                $request->input('end_date')
            );

            $rangeType = $request->input('range');
            $segments = $this->splitIntoSixSegments($startDate, $endDate);

            $labels = [];
            $totalData = [];

            foreach ($segments as $segment) {
                // Label formatting
                $labels[] = $rangeType === 'weekly'
                    ? $segment['start']->format('d M')
                    : $segment['start']->format('d M') . ' - ' . $segment['end']->format('d M');

                // Total commission across all users in this segment
                $totalCommission = WalletLedger::where('transaction_type', 4)
                    ->where('transaction_nature', 1)
                    ->whereBetween('created_at', [$segment['start'], $segment['end']])
                    ->sum('balance');

                $totalData[] = round($totalCommission, 2);
            }

            return $this->okResponse([
                'labels' => $labels,
                'total_commission' => $totalData
            ], 'Commission breakdown chart retrieved');
        } catch (Exception $e) {
            Log::error("AdminCommissionTotalError - Admin: " . optional($authUser)->id, [
                'error' => $e->getMessage()
            ]);
            return $this->serverErrorResponse('Failed to retrieve commission total');
        }
    }

    public function leadsSummarying(Request $request)
    {
        try {
            $authUser = auth('admin')->user();
            if (!$authUser) return $this->unauthorizedResponse('Authentication required');

            [$startDate, $endDate] = $this->getDateRange(
                $request->input('range'),
                $request->input('start_date'),
                $request->input('end_date')
            );

            $segments = $this->splitIntoSixSegments($startDate, $endDate);
            $rangeType = $request->input('range');

            $labels = [];
            $categories = [];

            foreach ($segments as $index => $segment) {
                // Label formatting
                $labels[] = $rangeType === 'weekly'
                    ? $segment['start']->format('d M')
                    : $segment['start']->format('d M') . ' - ' . $segment['end']->format('d M');

                // Fetch leads summary for the segment (no user filter)
                $data = Leads::selectRaw('product_categories.product_category, COUNT(leads.id) as total_leads')
                    ->join('product_categories', 'leads.product_category_id', '=', 'product_categories.id')
                    ->whereBetween('leads.created_at', [$segment['start'], $segment['end']])
                    ->groupBy('product_categories.product_category')
                    ->get();

                // Format category data
                foreach ($data as $row) {
                    $cat = $row->product_category;
                    $count = $row->total_leads;

                    // Initialize category array
                    if (!isset($categories[$cat])) {
                        $categories[$cat] = array_fill(0, count($segments), 0);
                    }

                    // Set current segment count
                    $categories[$cat][$index] = $count;
                }
            }

            return $this->okResponse([
                'labels' => $labels,
                'categories' => $categories,
            ], 'Leads summary by category and time retrieved');
        } catch (Exception $e) {
            Log::error("LeadsSummaryChartError - Admin: " . optional($authUser)->id, [
                'error' => $e->getMessage()
            ]);
            return $this->serverErrorResponse('Failed to retrieve leads summary chart');
        }
    }

    public function leadStatusPieing(Request $request)
    {
        try {
            $authUser = auth('admin')->user();
            if (!$authUser) {
                return $this->unauthorizedResponse('Authentication required');
            }

            [$startDate, $endDate] = $this->getDateRange(
                $request->input('range'),
                $request->input('start_date'),
                $request->input('end_date')
            );

            $segments = $this->splitIntoSixSegments($startDate, $endDate);
            $rangeType = $request->input('range');

            $labels = [];
            $progress = [];
            $approved = [];
            $rejected = [];

            foreach ($segments as $segment) {
                // Get all leads in current segment
                $leads = Leads::query()
                    ->whereBetween('created_at', [$segment['start'], $segment['end']])
                    ->whereIn('application_status', [4, 5, 6])
                    ->get()
                    ->groupBy('application_status')
                    ->mapWithKeys(function ($group, $key) {
                        return [
                            match ($key) {
                                4 => 'Progress',
                                5 => 'Approved',
                                6 => 'Rejected',
                                default => 'Unknown'
                            } => $group->count()
                        ];
                    });

                // Label
                $labels[] = $rangeType === 'weekly'
                    ? $segment['start']->format('d M')
                    : $segment['start']->format('d M') . ' - ' . $segment['end']->format('d M');

                // Chart data
                $progress[] = $leads->get('Progress', 0);
                $approved[] = $leads->get('Approved', 0);
                $rejected[] = $leads->get('Rejected', 0);
            }

            return $this->okResponse([
                'labels'   => $labels,
                'progress' => $progress,
                'approved' => $approved,
                'rejected' => $rejected
            ], 'Lead status chart data retrieved');
        } catch (Exception $e) {
            Log::error("LeadStatusPieChartError - Admin: " . optional($authUser)->id, [
                'error' => $e->getMessage()
            ]);
            return $this->serverErrorResponse('Failed to retrieve chart data');
        }
    }

    private function splitIntoSixSegments(Carbon $start, Carbon $end)
    {
        $totalDays = $start->diffInDays($end);
        $intervalLength = ceil($totalDays / 6);

        $segments = [];

        for ($i = 0; $i < 6; $i++) {
            $segmentStart = (clone $start)->addDays($i * $intervalLength);
            $segmentEnd = (clone $segmentStart)->addDays($intervalLength - 1);

            $segments[] = [
                'start' => $segmentStart,
                'end'   => $segmentEnd->lt($end) ? $segmentEnd : $end,
            ];
        }

        return $segments;
    }

    protected function getDateRange($range, $from = null, $to = null)
    {
        $now = now();

        return match ($range) {
            'weekly'        => [$now->copy()->subDays(6)->startOfDay(), $now->copy()->subDay()->endOfDay()],
            'monthly'       => [$now->copy()->subDays(29)->startOfDay(), $now->copy()->subDay()->endOfDay()],
            'quarterly'     => [$now->copy()->subDays(89)->startOfDay(), $now->copy()->subDay()->endOfDay()],
            'halfyear',
            'half_yearly'   => [$now->copy()->subDays(181)->startOfDay(), $now->copy()->subDay()->endOfDay()],
            'yearly'        => [$now->copy()->subDays(364)->startOfDay(), $now->copy()->subDay()->endOfDay()],
            'custom'        => [Carbon::parse($from)->startOfDay(), Carbon::parse($to)->endOfDay()],
            default         => [$now->startOfMonth(), $now->endOfMonth()],
        };
    }
}
