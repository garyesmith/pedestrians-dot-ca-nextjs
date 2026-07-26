// outputs summary of pedestrian injuries and fatalities for one single collision

import { LocationRow } from "@/lib/locations-type";

type SummaryProps = {
  row: LocationRow;
};

export default function FatalityInjurySummary({ row }: SummaryProps) {

    return (
        <>
            {!!row.pedestrians_fatal &&
                <span className="text-red-600 whitespace-nowrap inline-flex items-center text-lg">
                    {   
                    Array.from({ length: row.pedestrians_fatal })
                        .map((_, index) => (
                        <img key={index} 
                            src="/walk-red.svg" 
                            alt="Pedestrian Fatality" 
                            className="h-[16px] w-auto m-0 p-0" 
                        />
                        ))
                    }
                    {row.pedestrians_fatal==1 && `${row.pedestrians_fatal} fatality.`}
                    {row.pedestrians_fatal>1 && `${row.pedestrians_fatal} fatalities.`}
                </span>
            }
            {!!row.pedestrians_injured && 
                <span className="text-orange-600 whitespace-nowrap inline-flex items-center text-lg">
                    { 
                        Array.from({ length: row.pedestrians_injured })
                            .map((_, index) => (
                            <img key={index} 
                                src="/walk-orange.svg" 
                                alt="Pedestrian Injury" 
                                className="h-[16px] w-auto m-0 p-0" 
                            />
                            ))
                    }    
                    {row.pedestrians_injured} injury.
                </span>
            }
        </>
    );
}