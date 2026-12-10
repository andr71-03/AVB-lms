<?php

use App\Http\Controllers\Admin\UserActivityController;
use App\Http\Controllers\Admin\UserManagementController;
use App\Http\Controllers\AuthorController;
use App\Http\Controllers\AuthorProfileController;
use App\Http\Controllers\BookController;
use App\Http\Controllers\BookUploadController;
use App\Http\Controllers\CatalogController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\GenreController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\PersonalLibraryController;
use App\Http\Controllers\PublisherController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\SearchController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {

    Route::get('dashboard', DashboardController::class)->name('dashboard');
    Route::get('catalog', [CatalogController::class, 'index'])->name('catalog.index');
    Route::get('catalog/books/{book}', [BookController::class, 'publicShow'])->name('catalog.books.show');
    Route::get('catalog/books/{book}/read', [BookController::class, 'read'])->name('catalog.books.read');
    Route::put('library/{book}', [PersonalLibraryController::class, 'store'])->name('library.books.store');
    Route::delete('library/{book}', [PersonalLibraryController::class, 'destroy'])->name('library.books.destroy');
    Route::patch('catalog/books/{book}/read-status', [PersonalLibraryController::class, 'updateReadStatus'])
        ->name('book-reading-status.update');
    Route::post('catalog/books/{book}/reviews', [ReviewController::class, 'storeFromReader'])
        ->name('catalog.books.reviews.store');
    Route::get('library', [PersonalLibraryController::class, 'index'])->name('library.index');
    Route::get('reading-history', [PersonalLibraryController::class, 'history'])->name('reading-history.index');
    Route::get('my-books', [BookUploadController::class, 'index'])->name('my-books.index');
    Route::get('my-books/create', [BookUploadController::class, 'create'])->name('my-books.create');
    Route::post('my-books', [BookUploadController::class, 'store'])->name('my-books.store');
    Route::get('my-books/{book}/edit', [BookUploadController::class, 'edit'])->name('my-books.edit');
    Route::patch('my-books/{book}', [BookUploadController::class, 'update'])->name('my-books.update');
    Route::get('my-reviews', [ReviewController::class, 'mine'])->name('my-reviews.index');
    Route::get('my-reviews/{review}/edit', [ReviewController::class, 'editMine'])->name('my-reviews.edit');
    Route::patch('my-reviews/{review}', [ReviewController::class, 'updateMine'])->name('my-reviews.update');
    Route::delete('my-reviews/{review}', [ReviewController::class, 'destroyMine'])->name('my-reviews.destroy');
    Route::get('notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::get('notifications/{notification}', [NotificationController::class, 'open'])->name('notifications.open');
    Route::patch('notifications/read-all', [NotificationController::class, 'markAllRead'])->name('notifications.read-all');
    Route::get('admin/users', [UserManagementController::class, 'index'])
        ->middleware('admin')
        ->name('admin.users.index');
    Route::patch('admin/users/{user}/role', [UserManagementController::class, 'updateRole'])
        ->middleware('admin')
        ->name('admin.users.update-role');

    Route::middleware('admin')->group(function () {
        Route::get('search', SearchController::class)->name('search.index');
        Route::get('search/suggestions', [SearchController::class, 'suggestions'])->name('search.suggestions');

        Route::get('admin/activities', [UserActivityController::class, 'index'])
            ->name('admin.activities.index');

        Route::resource('authors', AuthorController::class);

        Route::resource('authorprofiles', AuthorProfileController::class)
            ->parameters(['authorprofiles' => 'authorProfile']);

        Route::resource('books', BookController::class)->except(['show']);

        Route::put('genres/{genre}/books', [GenreController::class, 'syncBooks'])->name('genres.books.update');
        Route::resource('genres', GenreController::class);

        Route::resource('publishers', PublisherController::class);

        Route::resource('reviews', ReviewController::class);
    });
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
