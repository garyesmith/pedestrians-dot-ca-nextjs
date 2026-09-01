"use client";

import Form from 'next/form';
import DateRangePicker from "@/components/date-range-picker";
import { usePathname, useSearchParams } from "next/navigation";
import { useRef, useState, useEffect } from "react";

type Props = {
  cities: any[];
};

export default function CollisionsMapFilter({
  cities,
}: Props) {

    const formRef = useRef<HTMLFormElement>(null);

    const pathname = usePathname();
    
    const [filter, setFilter] = useState("all");
    const [selectKey, setSelectKey] = useState(0);
      
    const searchParams = useSearchParams()
    const cityValue = searchParams.get('city') || filter

    // ensures when user leaves and returns to the page, the select resets
    useEffect(() => {
        setFilter("all");
        setSelectKey((k) => k + 1);
    }, []);

    // auto-submit form when selected city changes
    function handleCityChange() {
        const params = new URLSearchParams(searchParams.toString());
        params.set("page", "1");
        params.delete("selectedCollisionId");
        formRef.current?.requestSubmit()
    }
    
    return (
        <Form action="" ref={formRef} autoComplete="off" className="flex flex-wrap w-full gap-2 mt-5">
            <div className="font-body flex flex-col w-full sm:w-[280px]">
                <select 
                autoComplete="off"
                key={selectKey}
                defaultValue={cityValue}
                name="city" 
                id="city" 
                className="font-body px-4 py-0 rounded-md border bg-gray-100 border-gray-200 h-10 text-base"
                onChange={handleCityChange}
                >
                    <option value={filter}>All Ontario Cities</option>
                    {cities.map(city => (
                        <option key={city} value={city}>
                        {city}
                        </option>
                    ))}
                </select>
            </div>
            <div className="font-body flex flex-col text-base w-full sm:w-[280px]">
                <DateRangePicker key={pathname} formRef={formRef} />
            </div>
        </Form>
    );

}