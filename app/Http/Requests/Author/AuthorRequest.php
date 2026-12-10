<?php

namespace App\Http\Requests\Author;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;


class AuthorRequest extends FormRequest
{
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
        return [
            'name' => ['required', 'string', 'min:5', 'max:50'],
            'publisher_id' => ['required', 'exists:Publisher,id','integer']
        ];
    }

    public function messages()
    {
        return [
            'name.required' => 'Author name is required',
            'name.min' => 'Author minimum name is 5 characters',
            'name.max' => 'Author maximum name is 50 characters'

        ];
    }
}
