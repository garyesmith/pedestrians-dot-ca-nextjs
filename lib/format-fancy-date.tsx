// Reformat a given date string to 'N days ago' if the date is within 7 days
// If the date string is older, reformat it to MMM d, yyyy
// If the date string is invalid, return string 'NO DATE'

import { format, differenceInDays, differenceInHours, formatDistanceToNow } from 'date-fns';

export default function formatFancyDate(dateStr:string, timeOfDayStr:string) {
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
        const daysAgo=differenceInDays(new Date(), dateStr);
        const hoursAgo = Math.abs(differenceInHours(new Date(), dateStr));
        if (daysAgo<1 && hoursAgo>0 && hoursAgo < 24) {
            return "Less than a day ago"+timeOfDayStr;
        }
        if (daysAgo<3) {
            return formatDistanceToNow(dateStr, { addSuffix: true })+timeOfDayStr;
        } else {
            return format(dateStr, 'MMM d, yyyy')+timeOfDayStr;
        }
    } catch (error) {
        console.log(error);
        return 'NO DATE';
    }
    
}