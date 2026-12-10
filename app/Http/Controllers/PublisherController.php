<?php

namespace App\Http\Controllers;

use App\Models\Publisher;
use App\Services\PublisherService;
use App\Http\Requests\Publisher\PublisherRequest;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PublisherController extends Controller
{

public function __construct(
        private readonly PublisherService $publisherService
    ) {}


    /**
     * Display a listing of the resource.
     */

public function index(Request $req): Response
    {
        $search = $req->search;
        $publishers = $this->publisherService->paginate(
            is_string($search) ? $search : null, 10
        );

        return Inertia::render('publishers/index', [
            'publishers' => $publishers,
            'filters' => [
                'search' => is_string($search) ? $search : '',
            ]
        ]);
    }
//    public function index()
// {
//     $publishers = Publisher::select(['id', 'publisher_name'])->with([
//         'authors:id,publisher_id,name',
//         'books:id,publisher_id,title',
//     ])->get();

//     // dd($publishers);

    
//     return Inertia::render('publishers/index', [
//         'publishers' => $publishers,
//     ]);
// }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        return Inertia::render('publishers/create');
    }
    

    /**
     * Store a newly created resource in storage.
     */
    public function store(PublisherRequest $request)
    {
        $this->publisherService->create($request->validated());

        return to_route('publishers.index');
    }

    /**
     * Display the specified resource.
     */
    public function show(Publisher $publisher)
    {
        $publisher->load([
            'authors:id,publisher_id,name',
            'books:id,publisher_id,title',
        ]);

        return Inertia::render('publishers/show', [
            'publisher' => [
                'id' => $publisher->id,
                'name' => $publisher->publisher_name,
                'authors' => $publisher->authors->map(fn ($author) => [
                    'id' => $author->id,
                    'name' => $author->name,
                ])->values(),
                'books' => $publisher->books->map(fn ($book) => [
                    'id' => $book->id,
                    'title' => $book->title,
                ])->values(),
            ],
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Publisher $publisher): Response
    {
        return Inertia::render('publishers/edit', [
            'publisher' => $publisher,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(PublisherRequest $request, Publisher $publisher)
    {
        $this->publisherService->update($publisher, $request->validated());

        return to_route('publishers.index');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Publisher $publisher)
    {
        if ($publisher->books()->exists()) {
            return back()->withErrors([
                'publisher' => 'This publisher cannot be deleted while books are assigned to it.',
            ]);
        }

        $this->publisherService->delete($publisher);

        return to_route('publishers.index');
    }
}
