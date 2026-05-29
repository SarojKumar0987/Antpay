<?php

namespace App\Http\Controllers\Auth\User;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Leads;
use App\Models\WalletLedger;
use Illuminate\Support\Facades\Log;
use App\Traits\ApiResponse;
use Carbon\Carbon;
use Exception;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class UserDashboardController extends Controller
{
    use ApiResponse;

    public function leadsTrends(Request $request)
    {
        try {
            $authUser = auth('user')->user();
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
                    ->where(function ($query) use ($authUser) {
                        switch ($authUser->buddy_type) {
                            case 1:
                            case 3:
                                $query->where('user_id', $authUser->id);
                                break;
                            case 2:
                                $childIds = User::where('parent_id', $authUser->id)->pluck('id')->toArray();
                                $query->where(function ($q) use ($authUser, $childIds) {
                                    $q->where('user_id', $authUser->id)
                                        ->orWhereIn('user_id', $childIds);
                                });
                                break;
                            default:
                                $query->where('user_id', $authUser->id);
                                break;
                        }
                    })
                    ->whereBetween('created_at', [$segment['start'], $segment['end']]);

                // Label formatting
                $labels[] = $rangeType === 'weekly'
                    ? $segment['start']->format('d M')
                    : $segment['start']->format('d M') . ' - ' . $segment['end']->format('d M');

                // Counts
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
            Log::error("LeadsTrendError - User: " . optional($authUser)->id, [
                'error' => $e->getMessage()
            ]);
            return $this->serverErrorResponse('Failed to retrieve leads trend');
        }
    }

    public function leadListings(Request $request)
    {
        try {
            $authUser = auth('user')->user();
            if (!$authUser) return $this->unauthorizedResponse('Authentication required');

            // Get date range
            [$startDate, $endDate] = $this->getDateRange(
                $request->input('range'),
                $request->input('start_date'),
                $request->input('end_date')
            );

            // Build base query with buddy_type filtering
            $query = Leads::query()
                ->where(function ($query) use ($authUser) {
                    switch ($authUser->buddy_type) {
                        case 1:
                        case 3:
                            $query->where('user_id', $authUser->id);
                            break;
                        case 2:
                            $childIds = User::where('parent_id', $authUser->id)->pluck('id')->toArray();
                            $query->where(function ($q) use ($authUser, $childIds) {
                                $q->where('user_id', $authUser->id)
                                    ->orWhereIn('user_id', $childIds);
                            });
                            break;
                        default:
                            $query->where('user_id', $authUser->id);
                    }
                })
                ->whereBetween('created_at', [$startDate, $endDate]);

            // Lead stats
            $totalLeads     = (clone $query)->count();
            $leadsApproved  = (clone $query)->where('application_status', 5)->count();
            $leadsRejected  = (clone $query)->where('application_status', 6)->count();
            $leadsInProcess = (clone $query)->whereIn('application_status', [1, 2])->count();
            $leadsVerified  = (clone $query)->where('is_verified', true)->count();

            // Earnings logic
            $commissionPaid = 0;
            $totalEarnings = 0;
            $projectedCommission = 0;

            if (in_array($authUser->buddy_type, [1, 2])) {
                $loginWallet = WalletLedger::where('user_id', $authUser->id)
                    ->whereBetween('created_at', [$startDate, $endDate]);

                $login_user_commission = (clone $loginWallet)->where('transaction_type', 4)->sum('balance');
                $login_user_earnings   = (clone $loginWallet)->whereIn('transaction_type', [3, 4])->sum('balance');

                $child_user_commission = 0;
                $child_user_earnings = 0;

                if ($authUser->buddy_type == 2) {
                    $childIds = User::where('parent_id', $authUser->id)->pluck('id')->toArray();
                    if (!empty($childIds)) {
                        $childWallet = WalletLedger::whereIn('user_id', $childIds)
                            ->whereBetween('created_at', [$startDate, $endDate]);

                        $child_user_commission = (clone $childWallet)->where('transaction_type', 4)->sum('balance');
                        $child_user_earnings   = (clone $childWallet)->whereIn('transaction_type', [3, 4])->sum('balance');
                    }
                }

                $commissionPaid = round($login_user_commission + $child_user_commission, 2);
                $totalEarnings  = round($login_user_earnings + $child_user_earnings, 2);

                $projectedLeads = max(0, $totalLeads - $leadsApproved - $leadsRejected);
                $projectedCommission = $totalLeads > 0
                    ? round($projectedLeads * ($commissionPaid / $totalLeads), 2)
                    : 0;
            }

            return $this->okResponse([
                'total_leads'          => $totalLeads,
                'leads_approved'       => $leadsApproved,
                'leads_rejected'       => $leadsRejected,
                'leads_verified'       => $leadsVerified,
                'leads_process'        => $leadsInProcess,
                'commission_paid'      => $commissionPaid,
                'total_earnings'       => $totalEarnings,
                'projected_commission' => $projectedCommission,
            ], 'Lead summary retrieved');
        } catch (Exception $e) {
            Log::error("LeadListingError - User: " . optional($authUser)->id, ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Failed to retrieve lead data');
        }
    }

    public function CommissionTotals(Request $request)
    {
        try {
            $authUser = auth('user')->user();
            if (!$authUser) {
                return $this->unauthorizedResponse('Authentication required');
            }

            if (!in_array($authUser->buddy_type, [1, 2])) {
                return $this->okResponse([
                    'labels' => [],
                    'total_commission' => []
                ], 'Commission not available for this user type');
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

            $childIds = $authUser->buddy_type == 2
                ? User::where('parent_id', $authUser->id)->pluck('id')->toArray()
                : [];

            foreach ($segments as $segment) {
                // Label formatting
                $labels[] = $rangeType === 'weekly'
                    ? $segment['start']->format('d M')
                    : $segment['start']->format('d M') . ' - ' . $segment['end']->format('d M');

                // Login commission
                $loginCommission = WalletLedger::where('user_id', $authUser->id)
                    ->where('transaction_type', 4)
                    ->where('transaction_nature', 1)
                    ->whereBetween('created_at', [$segment['start'], $segment['end']])
                    ->sum('balance');

                // Child commission
                $childCommission = 0;
                if (!empty($childIds)) {
                    $childCommission = WalletLedger::whereIn('user_id', $childIds)
                        ->where('transaction_type', 4)
                        ->where('transaction_nature', 1)
                        ->whereBetween('created_at', [$segment['start'], $segment['end']])
                        ->sum('balance');
                }

                $totalData[] = round($loginCommission + $childCommission, 2);
            }

            return $this->okResponse([
                'labels' => $labels,
                'total_commission' => $totalData
            ], 'Commission breakdown chart retrieved');
        } catch (Exception $e) {
            Log::error("CommissionTotalError - User: " . optional($authUser)->id, ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Failed to retrieve commission total');
        }
    }

    public function leadsSummarys(Request $request)
    {
        try {
            $authUser = auth('user')->user();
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

            foreach ($segments as $segment) {
                // Build segment label
                $labels[] = $rangeType === 'weekly'
                    ? $segment['start']->format('d M')
                    : $segment['start']->format('d M') . ' - ' . $segment['end']->format('d M');

                // Fetch leads summary for this segment
                $data = Leads::selectRaw('product_categories.product_category, COUNT(leads.id) as total_leads')
                    ->join('product_categories', 'leads.product_category_id', '=', 'product_categories.id')
                    ->whereBetween('leads.created_at', [$segment['start'], $segment['end']])
                    ->where(function ($query) use ($authUser) {
                        switch ($authUser->buddy_type) {
                            case 1:
                            case 3:
                                $query->where('leads.user_id', $authUser->id);
                                break;
                            case 2:
                                $childIds = User::where('parent_id', $authUser->id)->pluck('id')->toArray();
                                $query->where(function ($q) use ($authUser, $childIds) {
                                    $q->where('leads.user_id', $authUser->id)
                                        ->orWhereIn('leads.user_id', $childIds);
                                });
                                break;
                            default:
                                $query->where('leads.user_id', $authUser->id);
                        }
                    })
                    ->groupBy('product_categories.product_category')
                    ->get();

                // Merge segment data into $categories
                foreach ($data as $row) {
                    $cat = $row->product_category;
                    $count = $row->total_leads;

                    if (!isset($categories[$cat])) {
                        $categories[$cat] = array_fill(0, count($segments), 0);
                    }

                    $categories[$cat][count($labels) - 1] = $count;
                }
            }

            return $this->okResponse([
                'labels' => $labels,
                'categories' => $categories,
            ], 'Leads summary by category and time retrieved');
        } catch (Exception $e) {
            Log::error("LeadsSummaryChartError - User: " . optional($authUser)->id, [
                'error' => $e->getMessage()
            ]);
            return $this->serverErrorResponse('Failed to retrieve leads summary chart');
        }
    }

    public function leadStatusPies(Request $request)
    {
        try {
            $authUser = auth('user')->user();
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
                $leads = Leads::query()
                    ->where(function ($query) use ($authUser) {
                        switch ($authUser->buddy_type) {
                            case 1:
                            case 3:
                                $query->where('user_id', $authUser->id);
                                break;
                            case 2:
                                $childIds = User::where('parent_id', $authUser->id)->pluck('id')->toArray();
                                $query->where(function ($q) use ($authUser, $childIds) {
                                    $q->where('user_id', $authUser->id)
                                        ->orWhereIn('user_id', $childIds);
                                });
                                break;
                            default:
                                $query->where('user_id', $authUser->id);
                        }
                    })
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

                // Conditional label formatting
                $labels[] = $rangeType === 'weekly'
                    ? $segment['start']->format('d M')
                    : $segment['start']->format('d M') . ' - ' . $segment['end']->format('d M');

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
            Log::error("LeadStatusPieChartError - User: " . optional($authUser)->id, [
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
