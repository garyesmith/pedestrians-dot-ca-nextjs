
// Split out just the base domain from a full URL, without any www prefix
// If the URL is invalid, return "UNKNOWN"

export function getDomainFromUrl(url:string) {
    try {
        return url.replace('http:','https:')
                .replace("https://","")
                .replace("www.","")
                .split('/')[0];
    } catch(error) {
        console.log(error);
        return 'UNKNOWN';
    }
}