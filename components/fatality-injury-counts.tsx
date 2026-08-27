// outputs summary of pedestrian injuries and fatalities for one single collision

import { CollisionRecord } from "@/lib/types/collisions";

type SummaryProps = {
  row: CollisionRecord;
};

export default function FatalityInjuryCounts({ row }: SummaryProps) {

    return (
        <>
            {!!row.pedestrians_fatal &&
                <span className="text-base text-red-600 whitespace-nowrap inline-flex items-baseline mr-3 -ml-1">
                    {   
                    Array.from({ length: row.pedestrians_fatal })
                        .map((_, index) => (
                        <img key={index} 
                            src="/walk-red.svg" 
                            alt="Pedestrian Fatality" 
                            className="h-5 w-auto self-center ml-0 pl-0" 
                        />
                        ))
                    }
                    {row.pedestrians_fatal==1 && <span className="ml-1 mr-2">Fatality</span>}
                    {row.pedestrians_fatal>1 && <span className="ml-1 mr-2">Fatalities</span>}
                </span>
            }
            {!!row.pedestrians_fatal && !!row.pedestrians_injured && <span> and </span>}
            {!!row.pedestrians_injured && 
                <span className="text-base text-orange-600 whitespace-nowrap inline-flex items-baseline mr-3 -ml-1">
                    { 
                        Array.from({ length: row.pedestrians_injured })
                            .map((_, index) => (
                            <img key={index} 
                                src="/walk-orange.svg" 
                                alt="Pedestrian Injury" 
                                className="h-5 w-auto self-center ml-0 pl-0" 
                            />
                            ))
                    }    
                    {row.pedestrians_injured==1 && <span className="ml-1 mr-2">Injury</span>}
                    {row.pedestrians_injured>1 && <span className="ml-1 mr-2">Injuries</span>}
                </span>
            }
        </>
    );
}