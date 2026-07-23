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
            <div className="flex flex-col w-full sm:w-[280px]">
                <select 
                name="city" 
                id="city" 
                className="px-4 py-0 rounded-md border bg-gray-100 border-gray-200 h-10 text-lg"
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
            <div className="flex flex-col text-lg w-full sm:w-[280px]">
                <DateRangePicker formRef={formRef} />
            </div>
        </Form>
    );

}