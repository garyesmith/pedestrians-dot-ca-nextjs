
// Split out just the base domain from a full URL, without any www prefix
// If the URL is invalid, return "UNKNOWN"

export function getDomainFromUrl(url:string) {
    try {
        url=url.replace('http:','https:')
                .replace("https://","")
                .replace("www.","")
                .split('/')[0];
    } catch(error) {
        console.log(error);
        return 'unknown';
    }
    switch(url) {
        case "cp24.com":
            return "CP24";
            break;
        case "citynews.ca":
            return "City News";
            break;
        case "toronto.citynews.ca":
            return "City News Toronto";
            break;
        case "ctvnews.ca":
            return "CTV News";
            break;
        case "cbc.ca":
            return "CBC News";
            break;
        case "thestar.com":
            return "The Toronto Star";
            break;
        case "chch.com":
            return "CHCH News";
            break;
        case "ottawacitizen.com":
            return "The Ottawa Citizen";
            break;
        case "theglobeandmail.com":
            return "The Globe & Mail";
            break;
        case "canoe.com":
            return "Canoe.com";
            break;
        case "torontosun.com":
            return "The Toronto Sun";
            break;
        case "globalnews.ca":
            return "Global News";
            break;
        case "globaltoronto.com":
            return "Global News Toronto";
            break;
        case "omnitv.ca":
            return "OMNI TV";
            break;
        case "nationalpost.com":
            return "The National Post";
            break;
        case "yorkregion.com":
            return "YorkRegion.com";
            break;
        case "bramptonguardian.com":
            return "The Brampton Guardian";
            break;
        case "sudbury.com":
            return "Sudbury.com";
            break;
        case "windsorstar.com":
            return "The Windsor Star";
            break;
        case "sootoday.com":
            return "Soo Today";
            break;
        case "quintenews.com":
            return "Quinte News";
            break;
        case "nugget.ca":
            return "North Bay Nugget";
            break;
        case "thegreenline.to":
            return "The Green Line";
            break;
        case "theconversation.com":
            return "The Conversation";
            break;
        case "inquinte.ca":
            return "InQuinte.ca";
            break;
        case "visionzerohfx.ghost.io":
            return "Vision Zero Kjipuktuk-Halifax";
            break;
        case "napaneetoday.ca":
            return "Napanee Today";
            break;
        default:
            return url;
    }
}