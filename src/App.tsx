import './App.css';
import { Button } from './components/ui/button';
import { CountryCodeCombobox } from './components/ui/combobox';
import { Input } from './components/ui/input';
import { LoaderCircle } from 'lucide-react';
import { ZCountryKeys, type TCountryKeys } from './lib/schema';
import { toast } from 'sonner';
import { useGetCountries, useTwoFactorAuth } from './lib/softpoint_endpoints';
import { countNums, formatPhoneNumber, handlePlaceholder } from './lib/utils';
import { useState } from 'react';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from './components/ui/card';

function CountryCodeCard() {
  const [code, setCode] = useState<TCountryKeys>('US');
  const [phone, setPhone] = useState<string>('');
  const { data, isPending, isError } = useGetCountries();
  const twoFactorAuthMutation = useTwoFactorAuth();
  const combinedDisableState =
    isPending || isError || !data || twoFactorAuthMutation.isPending;
  const phoneLength = data ? Number(data[code].phone_length) : 10;
  const overMaxPhoneLength = countNums(phone).length > phoneLength;
  const submitDisabledState =
    combinedDisableState || !phone.length || overMaxPhoneLength;

  async function handleSubmit() {
    if (phoneLength !== countNums(phone).length) {
      toast.error(`Invalid ${code} Phone Number`);
      return;
    }
    const phone_number = Number(countNums(phone).join(''));
    const country_id = data ? Number(data[code].id) : 1;
    await twoFactorAuthMutation.mutateAsync({ phone_number, country_id });
    if (!data) {
      toast.error('error submitting phone number');
      return;
    }
    toast.info('Phone Number Submitted Sucessfully');
    setPhone('');
  }
  function handlePhoneKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      if (!phone.length || overMaxPhoneLength) {
        return;
      }
      handleSubmit();
      return;
    }
    const val = phone[phone.length - 1];
    if (e.key === 'Backspace' && val === ')') {
      setPhone(phone.slice(0, phone.length - 1));
    }
  }
  function handlePhoneChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { value } = e.currentTarget;
    const nums = [];
    for (let i = 0; i < value.length; i++) {
      const valueNum = Number(value[i]);
      if (Number.isNaN(valueNum)) {
        continue;
      }
      if (Number(valueNum)) {
        nums.push(valueNum);
      } else if (value[i] == '0') {
        nums.push(0);
      }
    }
    setPhone(formatPhoneNumber(nums));
  }
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Country Code Selector</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2">
          <CountryCodeCombobox
            isDataError={isError}
            isDataPending={isPending}
            data={data}
            countryCodes={ZCountryKeys.options}
            code={code}
            setCode={setCode}
          />
          <div className="w-full gap-1">
            <Input
              maxLength={20}
              disabled={combinedDisableState}
              placeholder={handlePlaceholder(
                data ? Number(data[code].phone_length) : 10,
              )}
              type="tel"
              value={phone}
              onChange={handlePhoneChange}
              onKeyDown={handlePhoneKeyDown}
            />
            <div
              className={`pt-1 text-left w-full text-xs text-red-400 ${
                overMaxPhoneLength ? 'opacity-100' : 'opacity-0'
              }`}
            >
              Invalid {code} Phone Number
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex w-full justify-center">
        <Button
          onClick={handleSubmit}
          className={`${
            combinedDisableState ? 'cursor-default' : 'cursor-pointer'
          } px-32 w-40`}
          disabled={submitDisabledState}
        >
          {twoFactorAuthMutation.isPending ? (
            <>
              <div>Submitting...</div>
              <LoaderCircle className="animate-spin" />
            </>
          ) : (
            <div>Submit</div>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
function App() {
  return (
    <div className="w-full flex flex-col gap-8 items-center">
      <div className="text-4xl underline underline-offset-6">Softpoint LLC</div>
      <div className="text-muted-foreground">Made With ❤️ By Hasan Slater</div>
      <CountryCodeCard />
    </div>
  );
}

export default App;
