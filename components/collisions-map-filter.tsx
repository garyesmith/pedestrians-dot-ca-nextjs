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
                <div className="relative inline-block">
                    <select 
                        autoComplete="off"
                        key={selectKey}
                        defaultValue={cityValue}
                        name="city" 
                        id="city" 
                        className="appearance-none w-full font-body pl-4 pr-10 py-0 rounded-md border bg-gray-100 border-gray-200 h-10 text-base"
                        onChange={handleCityChange}
                    >
                        <option value={filter}>All Ontario Cities</option>
                        {cities.map(city => (
                            <option key={city} value={city}>
                            {city}
                            </option>
                        ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500">
                        <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
                            <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                        </svg>
                    </div>
                </div>
            </div>
            <div className="font-body flex flex-col text-base w-full sm:w-[280px]">
                <DateRangePicker key={pathname} formRef={formRef} />
            </div>
        </Form>
    );

}