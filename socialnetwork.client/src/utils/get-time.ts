export function getTimeAgo(dateString: string) {
    const postDate = new Date(dateString);
    const now = new Date;

    const difference = now.getTime() - postDate.getTime();

    const seconds = Math.floor(difference / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const months = Math.floor(days / 30);
    const years = Math.floor(months / 12);

    if (seconds < 60)
        return "Now";

    if (minutes < 60)
        return `${minutes}m`;

    if (hours < 24)
        return `${hours}h`;

    if (days < 365)
        return `${days}d`;

    if (months < 12) {
        if (months == 1)
            return `${months} month`;
        return `${months} months`;
    }
    return `${years}y ago`;
}