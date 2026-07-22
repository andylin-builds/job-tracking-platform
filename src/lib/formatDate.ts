export function DateTimeFormat(timeString: string): string {
    return new Intl.DateTimeFormat("zh-TW", {
        year: "numeric",
        month: "numeric",
        day: "numeric",
        timeZone: "Asia/Taipei",
    }).format(new Date(timeString));
}
