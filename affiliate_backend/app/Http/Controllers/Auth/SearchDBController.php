<?php
namespace App\Http\Controllers\Auth;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

use Illuminate\Support\Facades\Schema;
class SearchDBController extends Controller{

public function searchAll(Request $request)
{
    $keyword = $request->query('search');

    if (!$keyword) {
        return response()->json(['error' => 'Please provide a search keyword.'], 400);
    }

    $results = [];

    $tables = DB::select('SHOW TABLES');
    $dbName = env('DB_DATABASE');
    $tableKey = "Tables_in_{$dbName}";

    foreach ($tables as $table) {
        $tableName = $table->$tableKey;
        $columns = Schema::getColumnListing($tableName);

        $query = DB::table($tableName);

        $first = true;
        foreach ($columns as $column) {
            if ($first) {
                $query->where($column, 'LIKE', "%{$keyword}%");
                $first = false;
            } else {
                $query->orWhere($column, 'LIKE', "%{$keyword}%");
            }
        }

        $matches = $query->limit(5)->get(); // limit for performance
        if (!$matches->isEmpty()) {
            $results[$tableName] = $matches;
        }
    }

    return response()->json($results);
}
}
