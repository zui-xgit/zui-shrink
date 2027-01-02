<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ConvertImagesRequest extends FormRequest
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
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'images' => ['required', 'array', 'min:1', 'max:10'],
            'images.*' => [
                'required',
                'file',
                'mimetypes:image/jpeg,image/png,image/webp,image/gif,image/avif,image/bmp',
                'max:30720',
            ],
            'format' => ['required', 'string', 'in:WebP,JPG,PNG,AVIF,GIF,BMP'],
            'quality' => ['required', 'integer', 'between:1,100'],
        ];
    }

    /**
     * Get the error messages for the defined validation rules.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'images.required' => 'Select at least one image to convert.',
            'images.min' => 'Select at least one image to convert.',
            'images.max' => 'You can convert up to 10 images at a time.',
            'images.*.file' => 'Each item must be an uploaded file.',
            'images.*.mimetypes' => 'Only JPG, PNG, WebP, GIF, AVIF, and BMP images are accepted.',
            'images.*.max' => 'Each image must be 30MB or smaller.',
        ];
    }
}
