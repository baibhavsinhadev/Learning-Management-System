import assert from "node:assert/strict";

import mongoose from "#app/config/mongoose";

import { Enrollment } from "#app/modules/enrollments/enrollment.model";

import {
  ENROLLMENT_STATUSES,
  ENROLLMENT_SOURCES,
} from "#app/modules/enrollments/enrollment.constants";

const student = new mongoose.Types.ObjectId();
const course = new mongoose.Types.ObjectId();

const baseEnrollment = {
  student,
  course,

  source: ENROLLMENT_SOURCES.FREE,
  status: ENROLLMENT_STATUSES.ACTIVE,

  amountPaid: 0,
  currency: "USD",

  enrolledAt: new Date(),
  revokedAt: null,
};

async function verifyEnrollmentModel() {
  const valid = new Enrollment(baseEnrollment);

  await valid.validate();

  assert.equal(valid.status, ENROLLMENT_STATUSES.ACTIVE);
  assert.equal(valid.amountPaid, 0);

  const invalidFreeAmount = new Enrollment({
    ...baseEnrollment,
    amountPaid: 100,
  });

  await assert.rejects(invalidFreeAmount.validate());

  const invalidPaidAmount = new Enrollment({
    ...baseEnrollment,
    source: ENROLLMENT_SOURCES.STRIPE,
    amountPaid: 0,
  });

  await assert.rejects(invalidPaidAmount.validate());

  const negativeAmount = new Enrollment({
    ...baseEnrollment,
    amountPaid: -100,
  });

  await assert.rejects(negativeAmount.validate());

  const fractionalAmount = new Enrollment({
    ...baseEnrollment,
    source: ENROLLMENT_SOURCES.STRIPE,
    amountPaid: 100.5,
  });

  await assert.rejects(fractionalAmount.validate());

  const invalidCurrency = new Enrollment({
    ...baseEnrollment,
    currency: "INVALID",
  });

  await assert.rejects(invalidCurrency.validate());

  const invalidStatus = new Enrollment({
    ...baseEnrollment,
    status: "unknown",
  });

  await assert.rejects(invalidStatus.validate());

  const revokedWithoutDate = new Enrollment({
    ...baseEnrollment,
    status: ENROLLMENT_STATUSES.REVOKED,
  });

  await assert.rejects(revokedWithoutDate.validate());

  const activeWithRevocation = new Enrollment({
    ...baseEnrollment,
    revokedAt: new Date(),
  });

  await assert.rejects(activeWithRevocation.validate());

  const validRevoked = new Enrollment({
    ...baseEnrollment,
    status: ENROLLMENT_STATUSES.REVOKED,
    revokedAt: new Date(),
  });

  await validRevoked.validate();

  const invalidRevocationDate = new Enrollment({
    ...baseEnrollment,
    status: ENROLLMENT_STATUSES.REVOKED,
    revokedAt: new Date(baseEnrollment.enrolledAt.getTime() - 1000),
  });

  await assert.rejects(invalidRevocationDate.validate());

  const validPaid = new Enrollment({
    ...baseEnrollment,
    source: ENROLLMENT_SOURCES.STRIPE,
    amountPaid: 3300,
  });

  await validPaid.validate();
  process.stdout.write("Enrollment model validation passed.\n");
}

verifyEnrollmentModel().catch((error: unknown) => {
  process.stderr.write(`${String(error)}\n`);
  process.exitCode = 1;
});
