<?php

namespace Tests\Feature;

use App\Models\Plan;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class PlanCacheTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Schema::dropIfExists('plans');
        Schema::dropIfExists('features');
        Schema::dropIfExists('plan_features');
        Schema::create('plans', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->unsignedInteger('duration_months');
            $table->decimal('price', 10, 2);
            $table->string('status')->default('active');
            $table->timestamps();
        });
        Schema::create('features', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->timestamps();
        });
        Schema::create('plan_features', function (Blueprint $table) {
            $table->unsignedBigInteger('plan_id');
            $table->unsignedBigInteger('feature_id');
        });

        Cache::flush();
    }

    protected function tearDown(): void
    {
        Schema::dropIfExists('plans');
        Schema::dropIfExists('features');
        Schema::dropIfExists('plan_features');
        parent::tearDown();
    }

    public function test_active_plan_query_excludes_inactive_plans(): void
    {
        $active = Plan::create(['name' => 'Active', 'duration_months' => 1, 'price' => 10, 'status' => 'active']);
        Plan::create(['name' => 'Inactive', 'duration_months' => 1, 'price' => 10, 'status' => 'inactive']);

        $plans = Plan::getActivePlans();

        $this->assertSame([$active->id], $plans->modelKeys());
    }

    public function test_saving_a_plan_invalidates_the_active_plan_cache(): void
    {
        Plan::create(['name' => 'First', 'duration_months' => 1, 'price' => 10, 'status' => 'active']);
        $this->assertCount(1, Plan::getActivePlans());

        Plan::create(['name' => 'Second', 'duration_months' => 1, 'price' => 20, 'status' => 'active']);

        $this->assertCount(2, Plan::getActivePlans());
    }

    public function test_deleting_a_plan_invalidates_the_active_plan_cache(): void
    {
        $plan = Plan::create(['name' => 'First', 'duration_months' => 1, 'price' => 10, 'status' => 'active']);
        $this->assertCount(1, Plan::getActivePlans());

        $plan->delete();

        $this->assertCount(0, Plan::getActivePlans());
    }
}
