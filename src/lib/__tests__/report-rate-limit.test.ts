import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  MAX_CITIZEN_REPORTS_PER_HOUR,
  MAX_REJECTED_REPORTS_LAST_30D,
  evaluateCitizenReportQuota,
} from "../report-rate-limit";

describe("report-rate-limit", () => {
  it("allows citizen submissions below hourly and rejection limits", () => {
    const res = evaluateCitizenReportQuota({
      recentHourCount: 2,
      rejectedLast30DaysCount: 1,
    });
    assert.equal(res.allowed, true);
  });

  it("blocks citizen submissions exceeding hourly burst quota", () => {
    const res = evaluateCitizenReportQuota({
      recentHourCount: MAX_CITIZEN_REPORTS_PER_HOUR,
      rejectedLast30DaysCount: 0,
    });
    assert.equal(res.allowed, false);
    assert.ok(res.reason?.includes("per jam"));
  });

  it("blocks citizen submissions with repeated rejected reports in 30 days", () => {
    const res = evaluateCitizenReportQuota({
      recentHourCount: 0,
      rejectedLast30DaysCount: MAX_REJECTED_REPORTS_LAST_30D,
    });
    assert.equal(res.allowed, false);
    assert.ok(res.reason?.includes("30 hari terakhir"));
  });
});
