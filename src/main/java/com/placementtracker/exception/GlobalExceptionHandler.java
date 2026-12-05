
package com.placementtracker.exception;

import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger logger =
            LoggerFactory.getLogger(GlobalExceptionHandler.class);

    private Map<String, Object> createErrorResponse(
            String message,
            HttpStatus status,
            HttpServletRequest request) {

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("status", status.value());
        response.put("error", status.getReasonPhrase());
        response.put("message", message);
        response.put("path", request.getRequestURI());

        return response;
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleRequestValidation(
            MethodArgumentNotValidException exception,
            HttpServletRequest request) {

        Map<String, String> errors = new HashMap<>();

        exception.getBindingResult().getFieldErrors().forEach(error ->
                errors.put(error.getField(), error.getDefaultMessage())
        );

        Map<String, Object> response = createErrorResponse(
                "Please correct the validation errors.",
                HttpStatus.BAD_REQUEST,
                request
        );

        response.put("fieldErrors", errors);

        return ResponseEntity.badRequest().body(response);
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<Map<String, Object>> handleConstraintViolation(
            ConstraintViolationException exception,
            HttpServletRequest request) {

        Map<String, String> errors = new HashMap<>();

        exception.getConstraintViolations().forEach(error ->
                errors.put(
                        error.getPropertyPath().toString(),
                        error.getMessage()
                )
        );

        Map<String, Object> response = createErrorResponse(
                "Please correct the validation errors.",
                HttpStatus.BAD_REQUEST,
                request
        );

        response.put("fieldErrors", errors);

        return ResponseEntity.badRequest().body(response);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, Object>> handleIllegalArgument(
            IllegalArgumentException exception,
            HttpServletRequest request) {

        Map<String, Object> response = createErrorResponse(
                exception.getMessage() != null
                        ? exception.getMessage()
                        : "Invalid request.",
                HttpStatus.BAD_REQUEST,
                request
        );

        return ResponseEntity.badRequest().body(response);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, Object>> handleInvalidJson(
            HttpMessageNotReadableException exception,
            HttpServletRequest request) {

        Map<String, Object> response = createErrorResponse(
                "Invalid request data. Please check the submitted JSON.",
                HttpStatus.BAD_REQUEST,
                request
        );

        return ResponseEntity.badRequest().body(response);
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, Object>> handleDatabaseError(
            DataIntegrityViolationException exception,
            HttpServletRequest request) {

        logger.error(
                "Database constraint error at {}",
                request.getRequestURI(),
                exception
        );

        Map<String, Object> response = createErrorResponse(
                "The operation could not be completed because of a database constraint.",
                HttpStatus.CONFLICT,
                request
        );

        return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGeneralException(
            Exception exception,
            HttpServletRequest request) {

        logger.error(
                "Unexpected error at {} {}",
                request.getMethod(),
                request.getRequestURI(),
                exception
        );

        Map<String, Object> response = createErrorResponse(
                "An unexpected server error occurred. Please try again later.",
                HttpStatus.INTERNAL_SERVER_ERROR,
                request
        );

        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(response);
    }
}