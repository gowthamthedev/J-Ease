-- Google sign-in: optional password, unique Google subject id.
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;

CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT,
    "googleId" TEXT,
    "headline" TEXT NOT NULL DEFAULT '',
    "bio" TEXT NOT NULL DEFAULT '',
    "locality" TEXT NOT NULL DEFAULT '',
    "lat" REAL NOT NULL DEFAULT 11.0168,
    "lng" REAL NOT NULL DEFAULT 76.9558,
    "radiusKm" REAL NOT NULL DEFAULT 8,
    "mode" TEXT NOT NULL DEFAULT 'BOTH',
    "onboarded" BOOLEAN NOT NULL DEFAULT false,
    "isSample" BOOLEAN NOT NULL DEFAULT false,
    "avatarVersion" INTEGER NOT NULL DEFAULT 0,
    "sessionVersion" INTEGER NOT NULL DEFAULT 0,
    "trustScore" REAL NOT NULL DEFAULT 0,
    "ratingAvg" REAL NOT NULL DEFAULT 0,
    "ratingCount" INTEGER NOT NULL DEFAULT 0,
    "completedCount" INTEGER NOT NULL DEFAULT 0,
    "acceptedCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO "new_User" (
  "id", "name", "email", "passwordHash", "headline", "bio", "locality", "lat", "lng",
  "radiusKm", "mode", "onboarded", "isSample", "avatarVersion", "sessionVersion",
  "trustScore", "ratingAvg", "ratingCount", "completedCount", "acceptedCount", "createdAt"
)
SELECT
  "id", "name", "email", "passwordHash", "headline", "bio", "locality", "lat", "lng",
  "radiusKm", "mode", "onboarded", "isSample", "avatarVersion", "sessionVersion",
  "trustScore", "ratingAvg", "ratingCount", "completedCount", "acceptedCount", "createdAt"
FROM "User";

DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "User_googleId_key" ON "User"("googleId");

PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
