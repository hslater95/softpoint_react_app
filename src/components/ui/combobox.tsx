'use client';
import * as React from 'react';
import { Button } from './button';
import { CheckIcon, ChevronsUpDownIcon, LoaderCircle } from 'lucide-react';
import { type TCountryCodeRecord, type TCountryKeys } from '../../lib/schema';
import { cn } from '../../lib/utils';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from './command';
import { Popover, PopoverContent, PopoverTrigger } from './popover';

interface ICountryCodeSelect {
  code: TCountryKeys;
  setCode: React.Dispatch<React.SetStateAction<TCountryKeys>>;
  countryCodes: TCountryKeys[];
  data?: TCountryCodeRecord | null;
  isDataError: boolean;
  isDataPending: boolean;
}
export function CountryCodeCombobox({
  code,
  setCode,
  data,
  countryCodes,
  isDataPending,
  isDataError,
}: ICountryCodeSelect) {
  const [open, setOpen] = React.useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className="cursor-pointer" asChild>
        <Button
          disabled={!data || isDataPending || isDataError}
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="justify-between"
        >
          <div className="flex gap-2 items-center justify-center">
            {data && !isDataError && !isDataPending ? (
              <>
                <div className="text-xl">{data[code].flag}</div>
                <div>{data[code].calling_code}</div>
              </>
            ) : isDataError ? (
              <div>Error...</div>
            ) : (
              <>
                <div>Loading...</div>
                <LoaderCircle className="animate-spin" />
              </>
            )}
          </div>
          <ChevronsUpDownIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0">
        <Command>
          <CommandInput placeholder="Search..." />
          <CommandList>
            <CommandEmpty>No Results Found</CommandEmpty>
            <CommandGroup>
              {data &&
                countryCodes
                  .sort((a, b) => data[a].name.localeCompare(data[b].name))
                  .map((c) => (
                    <CommandItem
                      className="cursor-pointer"
                      key={c}
                      value={`${data[c].name} ${data[c].calling_code} ${c}`}
                      onSelect={() => {
                        setCode(c);
                        setOpen(false);
                      }}
                    >
                      <div className="flex gap-1 flex-nowrap">
                        <div>{data[c].flag}</div>
                        <div className="text-nowrap">{data[c].name}</div>
                        <div>{data[c].calling_code}</div>
                      </div>
                      <CheckIcon
                        className={cn(
                          'mr-2 h-4 w-4',
                          code === c ? 'opacity-100' : 'opacity-0',
                        )}
                      />
                    </CommandItem>
                  ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
