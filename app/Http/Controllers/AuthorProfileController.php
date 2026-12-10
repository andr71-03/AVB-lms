<?php

namespace App\Http\Controllers;

use App\Models\AuthorProfile;
use App\Models\Author;
use Inertia\Inertia;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AuthorProfileController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $search = $request->input('search');
        $authorProfiles = AuthorProfile::select(['id', 'author_id', 'bio'])
            ->with(['author:id,name'])
            ->when(is_string($search) && $search !== '', fn ($query) => $query->where('bio', 'like', "%{$search}%")
                ->orWhereHas('author', fn ($query) => $query->where('name', 'like', "%{$search}%")))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('authorprofiles/index', [
            'authorProfiles' => $authorProfiles,
            'filters' => ['search' => is_string($search) ? $search : ''],
        ]);
    }
    

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('authorprofiles/create', [
            'authors' => Author::query()->whereDoesntHave('profile')->orderBy('name')->get(['id', 'name']),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'author_id' => ['required', 'integer', 'exists:authors,id', 'unique:author_profiles,author_id'],
            'bio' => ['nullable', 'string'],
        ]);
        AuthorProfile::create($data);

        return to_route('authorprofiles.index');
    }

    /**
     * Display the specified resource.
     */
    public function show(AuthorProfile $authorProfile)
    {
        $authorProfile->load('author:id,name');

        return Inertia::render('authorprofiles/show', [
            'authorProfile' => [
                'id' => $authorProfile->id,
                'authorId' => $authorProfile->author?->id,
                'authorName' => $authorProfile->author?->name,
                'bio' => $authorProfile->bio,
            ],
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(AuthorProfile $authorProfile)
    {
        return Inertia::render('authorprofiles/edit', [
            'authorProfile' => $authorProfile,
            'authors' => Author::query()
                ->whereDoesntHave('profile')
                ->orWhereKey($authorProfile->author_id)
                ->orderBy('name')
                ->get(['id', 'name']),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, AuthorProfile $authorProfile)
    {
        $data = $request->validate([
            'author_id' => ['required', 'integer', 'exists:authors,id', Rule::unique('author_profiles', 'author_id')->ignore($authorProfile->id, 'id')],
            'bio' => ['nullable', 'string'],
        ]);
        $authorProfile->update($data);

        return to_route('authorprofiles.index');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(AuthorProfile $authorProfile)
    {
        $authorProfile->delete();

        return to_route('authorprofiles.index');
    }
}