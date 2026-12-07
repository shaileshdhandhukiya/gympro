<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'appName' => Setting::get('app_name', config('app.name')),
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'flash' => [
                'success' => session('success'),
                'error'   => session('error'),
            ],
            'settings' => [
                'business_name'    => Setting::get('business_name', ''),
                'business_email'   => Setting::get('business_email', ''),
                'business_phone'   => Setting::get('business_phone', ''),
                'business_address' => Setting::get('business_address', ''),
                'social_facebook'  => Setting::get('social_facebook', ''),
                'social_instagram' => Setting::get('social_instagram', ''),
                'social_twitter'   => Setting::get('social_twitter', ''),
                'social_linkedin'  => Setting::get('social_linkedin', ''),
                'google_maps_embed' => Setting::get('google_maps_embed', ''),
            ],
            'auth' => [
                'user' => $request->user() ? $request->user()->load('roles') : null,
                'permissions' => $request->user()?->getAllPermissions() ?? [],
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'csrf_token' => csrf_token(),
        ];
    }
}
