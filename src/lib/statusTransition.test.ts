import { describe, expect, it } from "vitest";
import isAllowedStatusTransition from "./statusTransition";

describe("isAllowedStatusTransition", () => {
    it("SAVED 可以轉換成 APPLIED", () => {
        expect(isAllowedStatusTransition({
            currentStatus: "SAVED",
            nextStatus: "APPLIED"
        })).toBe(true);
    });
    it("SAVED 可以轉換成 WITHDRAWN", () => {
        expect(isAllowedStatusTransition({
            currentStatus: "SAVED",
            nextStatus: "WITHDRAWN"
        })).toBe(true);
    });
    it("APPLIED 可以轉換成 INTERVIEWING", () => {
        expect(isAllowedStatusTransition({
            currentStatus: "APPLIED",
            nextStatus: "INTERVIEWING"
        })).toBe(true);
    });
    it("APPLIED 可以轉換成 OFFERED", () => {
        expect(isAllowedStatusTransition({
            currentStatus: "APPLIED",
            nextStatus: "OFFERED"
        })).toBe(true);
    });
    it("INTERVIEWING 可以轉換成 REJECTED", () => {
        expect(isAllowedStatusTransition({
            currentStatus: "INTERVIEWING",
            nextStatus: "REJECTED"
        })).toBe(true);
    });


    it("INTERVIEWING 不可退回 SAVED", () => {
        expect(isAllowedStatusTransition({
            currentStatus: "INTERVIEWING",
            nextStatus: "SAVED"
        })).toBe(false);
    });
    it("OFFERED 不可退回 APPLIED", () => {
        expect(isAllowedStatusTransition({
            currentStatus: "OFFERED",
            nextStatus: "APPLIED"
        })).toBe(false);
    });
    it("REJECTED 不可退回 INTERVIEWING", () => {
        expect(isAllowedStatusTransition({
            currentStatus: "REJECTED",
            nextStatus: "INTERVIEWING"
        })).toBe(false);
    });
    it("WITHDRAWN 不可退回 APPLIED", () => {
        expect(isAllowedStatusTransition({
            currentStatus: "WITHDRAWN",
            nextStatus: "APPLIED"
        })).toBe(false);
    });
});
