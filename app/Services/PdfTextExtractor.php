<?php

namespace App\Services;

use App\Exceptions\PdfTextExtractionException;
use Exception;
use Smalot\PdfParser\Parser;

class PdfTextExtractor
{
    public function extract(string $path): string
    {
        try {
            $content = trim((new Parser)->parseFile($path)->getText());
        } catch (Exception $exception) {
            throw new PdfTextExtractionException(
                'This PDF could not be read. Upload a valid PDF with selectable text.',
                previous: $exception,
            );
        }

        if ($content === '') {
            throw new PdfTextExtractionException('This PDF contains no selectable text to import.');
        }

        return $content;
    }
}
