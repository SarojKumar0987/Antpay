<?php
namespace App\Http\Controllers\Auth\User;
use App\Models\Lms;
use App\Models\Lmstiming;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;
use App\Jobs\CompleteLmsTiming;

class UserLmsController extends Controller
{
public function singleLms(Request $request, $id)
{
    $lms = Lms::with(['productCategory', 'timing'])->find($id);

    if (!$lms) {
        return response()->json(['error' => 'LMS record not found.'], 404);
    }

    $timing = Lmstiming::firstOrCreate(
        ['lms_id' => $lms->id, 'user_id' => Auth::id() ?? 0],
        [
            'category' => $lms->productCategory?->product_category,
            'title'    => $lms->title,
            'status'   => 'initialized',
        ]
    );
    CompleteLmsTiming::dispatch($timing->id)->delay(now()->addMinute());

    return response()->json([
        'success' => true,
        'status'  => 200,
        'message' => 'LMS record fetched successfully.',
        'data'    => [
            'id'                    => $lms->id,
            'title'                 => $lms->title,
            'duration'              => $lms->duration,
            'status'                => $lms->status,
            'file'                  => $lms->file,
            'created_at'            => $lms->created_at,
            'product_category_id'   => $lms->product_category_id,
            'product_category_name' => $lms->productCategory?->product_category,
            'timing_title'          => $timing->title,
            'timing_category'       => $timing->category,
        ],
    ]);
}


 public function index(Request $request)
    {
        $perPage   = $request->input('per_page', null);
        $startDate = $request->input('start_date');
        $endDate   = $request->input('end_date');
        $search    = $request->input('search');

        $query = Lms::with('productCategory');

        if ($startDate && $endDate) {
            $query->whereBetween('created_at', [$startDate, $endDate]);
        }

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('status', 'like', "%{$search}%");
            });
        }

        $query->orderBy('id', 'desc');
        $lms = $perPage ? $query->paginate($perPage) : $query->get();

        if ($perPage) {
            $lms = $query->paginate($perPage);

            $lms->getCollection()->transform(function ($item) {
                return [
                    'id'                    => $item->id,
                    'title'                 => $item->title,
                    'duration'              => $item->duration,
                    'status'                => $item->status,
                    'file'                  => $item->file,
                    'created_at'            => $item->created_at,
                    'product_category_id'   => $item->product_category_id,
                    'product_category_name' => $item->productCategory?->product_category,
                ];
            });
        } else {
            $lms = $query->get()->map(function ($item) {
                return [
                    'id'                    => $item->id,
                    'title'                 => $item->title,
                    'duration'              => $item->duration,
                    'status'                => $item->status,
                    'file'                  => $item->file,
                    'created_at'            => $item->created_at,
                    'product_category_id'   => $item->product_category_id,
                    'product_category_name' => $item->productCategory?->product_category,
                ];
            });
        }

        return response()->json([
            'success' => true,
            'status'  => 200,
            'message' => 'LMS records fetched successfully.',
            'data'    => $lms,
        ]);
    }
}
