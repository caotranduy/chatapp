package com.duay.authservice.exception;

/**
 * Customized exception-caught response
 */
public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String message) {
        super(message);
    }
}
