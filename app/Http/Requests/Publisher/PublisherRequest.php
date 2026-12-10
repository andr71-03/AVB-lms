<?php

namespace App\Http\Requests\Publisher;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PublisherRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $name = $this->input('publisher_name');

        if (is_string($name)) {
            $this->merge([
                'publisher_name' => preg_replace(
                    '/\s+/',
                    ' ',
                    trim($name)
                )
            ]);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $publisher = $this->route('publisher');

        return [
            'publisher_name' => [
                'required',
                'string',
                'max:100',
                Rule::unique('publishers', 'publisher_name')->ignore($publisher),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'publisher_name.required' => 'The publisher name field is required.',
        ];
    }


}
