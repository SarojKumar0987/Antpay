<?php

namespace App\Jobs;

use App\Models\Lmstiming;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Foundation\Bus\Dispatchable;

class CompleteLmsTiming implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $timingId;

    public function __construct($timingId)
    {
        $this->timingId = $timingId;
    }

    public function handle()
    {
        $timing = Lmstiming::find($this->timingId);
        if ($timing && $timing->status !== 'completed') {
            $timing->update(['status' => 'completed']);
        }
    }
}
