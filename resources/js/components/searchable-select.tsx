import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from '@/components/ui/combobox';

type Option = { id: number | string; label: string };

type Props = {
    id: string;
    value: string;
    options: Option[];
    placeholder: string;
    onValueChange: (value: string) => void;
    disabled?: boolean;
    required?: boolean;
    invalid?: boolean;
};

export default function SearchableSelect({
    id,
    value,
    options,
    placeholder,
    onValueChange,
    disabled = false,
    required = false,
    invalid = false,
}: Props) {
    const optionValues = options.map((option) => String(option.id));

    return (
        <Combobox
            items={optionValues}
            value={value || null}
            onValueChange={(nextValue) => onValueChange(nextValue ?? '')}
            itemToStringLabel={(item) => options.find((option) => String(option.id) === item)?.label ?? ''}
            autoHighlight
            disabled={disabled}
            required={required}
            name={id}
        >
            <ComboboxInput id={id} className="w-full" placeholder={placeholder} disabled={disabled} showClear aria-invalid={invalid} />
            <ComboboxContent>
                <ComboboxEmpty>No matching options.</ComboboxEmpty>
                <ComboboxList>
                    {(item: string) => {
                        const option = options.find((candidate) => String(candidate.id) === item);

                        return option ? (
                            <ComboboxItem key={item} value={item}>
                                {option.label}
                            </ComboboxItem>
                        ) : null;
                    }}
                </ComboboxList>
            </ComboboxContent>
        </Combobox>
    );
}
