FROM php:8.3-fpm

# Install system dependencies required for Laravel and Passkey cryptographic handling
RUN apt-get update && apt-get install -y \
    git \
    curl \
    libpng-dev \
    libonig-dev \
    libxml2-dev \
    zip \
    unzip \
    libgmp-dev

# Clear out installation package caches to keep the image slim
RUN apt-get clean && rm -rf /var/lib/apt/lists/*

# Install extensions for MySQL and high-precision math (gmp) required for Passkey verification math
RUN docker-php-ext-install pdo_mysql mbstring exif pcntl bcmath gd gmp

# Install Composer manually to manage PHP dependencies
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# Set the working directory inside the container context
WORKDIR /var/www

USER www-data