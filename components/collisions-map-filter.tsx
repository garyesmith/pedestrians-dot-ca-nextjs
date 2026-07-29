"use client";

import Form from 'next/form';
import DateRangePicker from "@/components/date-range-picker";
import { useRef } from "react";

type Props = {
  cities: any[];
};

export default function CollisionsMapFilter({
  cities,
}: Props) {

    const formRef = useRef<HTMLFormElement>(null);
      
    // auto-submit form when selected city changes
    function handleCityChange() {
        formRef.current?.requestSubmit()
    }
    
    return (
        <Form action="" ref={formRef} className="flex flex-wrap w-full gap-2 mt-5">
            <div className="font-body flex flex-col w-full sm:w-[280px]">
                <select 
                name="city" 
                id="city" 
                className="font-body px-4 py-0 rounded-md border bg-gray-100 border-gray-200 h-10 text-base"
                onChange={handleCityChange}
                >
                    <option value="All">All Ontario Cities</option>
                    {cities.map(city => (
                        <option key={city} value={city}>
                        {city}
                        </option>
                    ))}
                </select>
            </div>
            <div className="font-body flex flex-col text-base w-full sm:w-[280px]">
                <DateRangePicker formRef={formRef} />
            </div>
        </Form>
    );

}