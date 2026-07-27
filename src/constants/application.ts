export const applicationLabels = {
    company: "公司",
    position: "職位",
    url: "職缺連結",
    status: "狀態",
    appliedAt: "應徵日期",
    nextActionAt: "跟進日期",
    notes: "職缺備註",
} as const;

export const applicationFields = {
    company: "company",
    position: "position",
    url: "url",
    status: "status",
    notes: "notes",
    appliedAt: "appliedAt",
    nextActionAt: "nextActionAt",
} as const;

export const applicationMessages = {
    companyRequired: "公司名稱不可空白",
    positionRequired: "職位不可空白",
    invalidUrl: "請輸入完整網址，例如 https://example.com",
    invalidDate: "日期格式不正確",
    notesTooLong: "內容過長，請保持在 1000 字以內",
    emptyUpdate: "至少需要更新一個欄位",
} as const;

export const apiErrorMessages = {
    invalidApplicationId: "職缺 id 格式不正確",
    invalidEventId: "事件 id 格式不正確",
    notFound: "查無資料",
    invalidInput: "輸入資料不正確",
    invalidStatusTransition: "不允許的狀態變更",
} as const;
