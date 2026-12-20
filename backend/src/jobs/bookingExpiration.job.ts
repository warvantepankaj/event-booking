import BookingExpirationService from
  "../modules/bookings/services/bookingExpiration.service.js";

const EXPIRATION_INTERVAL_MS = 60 * 1000;

let expirationTimer: NodeJS.Timeout | undefined;

let runningJob: Promise<void> | undefined;

let isStopping = false;

// Execute booking expiration
const runBookingExpiration = async (): Promise<void> => {
  try {
    const result =
      await BookingExpirationService.processExpiredBookings();

    if (
      result.expiredCount > 0 ||
      result.failedCount > 0 ||
      result.reconciliationCount > 0
    ) {
      console.log(
        "Booking expiration job completed",
        result
      );
    }
  } catch (error) {
    console.error("Booking expiration job failed", {
      errorName:
        error instanceof Error
          ? error.name
          : "UnknownError",
    });
  }
};

// Prevent overlapping executions
const triggerBookingExpiration = (): void => {
  if (runningJob || isStopping) {
    return;
  }

  runningJob = runBookingExpiration().finally(() => {
    runningJob = undefined;
  });
};

// Start background job
export const startBookingExpirationJob = (): void => {
  if (expirationTimer || runningJob) {
    return;
  }

  isStopping = false;

  console.log("Booking expiration job started");

  // Process overdue bookings immediately
  triggerBookingExpiration();

  expirationTimer = setInterval(
    triggerBookingExpiration,
    EXPIRATION_INTERVAL_MS
  );

  expirationTimer.unref();
};

// Stop background job gracefully
export const stopBookingExpirationJob =
  async (): Promise<void> => {
    isStopping = true;

    if (expirationTimer) {
      clearInterval(expirationTimer);
      expirationTimer = undefined;
    }

    if (runningJob) {
      console.log(
        "Waiting for booking expiration job to finish..."
      );

      await runningJob;
    }

    console.log("Booking expiration job stopped");
  };