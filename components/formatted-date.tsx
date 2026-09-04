import { useState, useEffect } from 'react';
import { format, differenceInDays, differenceInHours, formatDistanceToNow } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';

interface FormattedDateProps {
  collisionDate: string;
  collisionTime: string;
}

const timeZone = 'America/Toronto';

export function FormattedDate({ collisionDate, collisionTime }: FormattedDateProps) {
    const [hasMounted, setHasMounted] = useState(false);

    function fancyFormatDate(dateStr:string, timeOfDayStr:string) {
        switch (timeOfDayStr) {
            case "Before Sunrise": 
                timeOfDayStr=" before sunrise"
                break;
            case "Morning": 
                timeOfDayStr=" in the morning";
                break;
            case "Afternoon": 
                timeOfDayStr=" in the afternoon";
                break;
            case "Evening": 
                timeOfDayStr=" in the evening";
                break;
            case "After Sunset": 
                timeOfDayStr=" after sunset";
                break;
            default: 
                timeOfDayStr="";
        }
        try {
            let rightNowZoned=toZonedTime(new Date(), timeZone);
            let dateStrZoned=toZonedTime(dateStr, timeZone);
            const daysAgo=differenceInDays(rightNowZoned, dateStrZoned);
            const hoursAgo = Math.abs(differenceInHours(rightNowZoned, dateStrZoned));
            if (daysAgo<1 && hoursAgo>0 && hoursAgo < 24) {
                return "A few hours ago";
            }
            if (daysAgo==1) {
                return "1 day ago "+timeOfDayStr;
            } else if (daysAgo<3) {
                return daysAgo+" days ago "+timeOfDayStr;
            } else {
                return format(dateStrZoned, 'MMM d, yyyy')+timeOfDayStr;
            }
        } catch (error) {
            console.log(error);
            return 'NO DATE';
        }
    }

    useEffect(() => {
    // Confirms the component is now running safely in the browser
    setHasMounted(true);
    }, []);

    // Server renders the fallback first; browser immediately updates it to the local date
    if (!hasMounted) {
        return <span>DATE...</span>; 
    }

    return <>{fancyFormatDate(collisionDate, collisionTime)}</>;
}