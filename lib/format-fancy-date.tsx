// Reformat a given date string to 'N days ago' if the date is within 7 days
// If the date string is older, reformat it to MMM d, yyyy
// If the date string is invalid, return string 'NO DATE'

import { format, differenceInDays, formatDistanceToNow } from 'date-fns';

export default function formatFancyDate(dateStr:string) {
    try {
        let daysAgo=differenceInDays(new Date(), dateStr);
        if (daysAgo<7) {
            return formatDistanceToNow(dateStr, { addSuffix: true });
        } else {
        return format(dateStr, 'MMM d, yyyy');
        }
    } catch (error) {
        console.log(error);
        return 'NO DATE';
    }
    
}