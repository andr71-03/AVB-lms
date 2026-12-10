<?php

namespace App\Http\Requests\Book;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class BookRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        $slug = $this->input('slug');

        if (is_string($slug) && filter_var($slug, FILTER_VALIDATE_URL)) {
            $path = parse_url($slug, PHP_URL_PATH);
            $slug = is_string($path) ? basename(rtrim($path, '/')) : '';

            $this->merge(['slug' => $slug]);
        }
    }

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $book = $this->route('book');

        return [
            'author_id' => ['nullable', 'integer', 'exists:authors,id'],
            'author_name' => ['nullable', 'string', 'max:255'],
            'publisher_id' => ['nullable', 'integer', 'exists:publishers,id'],
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'alpha_dash:ascii', Rule::unique('books', 'slug')->ignore($book)],
            'isbn' => ['nullable', 'string', 'max:17', Rule::unique('books', 'isbn')->ignore($book)],
            'description' => ['nullable', 'string'],
            'content' => ['required', 'string'],
            'image' => ['nullable', 'image', 'max:2048'],
            'image_url' => ['nullable', 'url:http,https', 'max:2048', function ($attribute, $value, $fail) {
                if ($this->hasFile('image') && filled($value)) {
                    $fail('Choose either an uploaded cover image or an image URL, not both.');
                }
            }],
            'genres' => ['sometimes', 'array'],
            'genres.*' => ['integer', 'distinct', 'exists:genres,id'],
        ];
    }
}
