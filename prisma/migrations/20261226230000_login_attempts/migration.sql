-- CreateTable
CREATE TABLE `login_attempts` (
    `email` VARCHAR(255) NOT NULL,
    `attempts` INTEGER NOT NULL,
    `expires_at` DATETIME(3) NOT NULL,

    INDEX `login_attempts_expires_at_idx`(`expires_at`),
    PRIMARY KEY (`email`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
