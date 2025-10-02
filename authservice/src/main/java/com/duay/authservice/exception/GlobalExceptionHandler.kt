package com.duay.authservice.exception

import org.slf4j.LoggerFactory
import org.springframework.dao.DataIntegrityViolationException
import org.springframework.http.HttpHeaders
import org.springframework.http.HttpMethod
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.security.authentication.BadCredentialsException
import org.springframework.web.HttpRequestMethodNotSupportedException
import org.springframework.web.bind.MethodArgumentNotValidException
import org.springframework.web.bind.annotation.ControllerAdvice
import org.springframework.web.bind.annotation.ExceptionHandler
import org.springframework.web.context.request.WebRequest
import org.springframework.web.servlet.resource.NoResourceFoundException

/**
 * A data class to represent a standardized error response.
 * Using a data class automatically provides equals(), hashCode(), toString(), etc.
 */
data class ErrorResponse(
    val status: Int,
    val message: String,
    val path: String,
    var validationErrors: List<String>? = null // Nullable list for validation errors
)

/**
 * Global exception handler to provide consistent error responses across the application.
 * Rewritten in Kotlin for conciseness and null safety.
 * -Duay-
 */
@ControllerAdvice
class GlobalExceptionHandler {

    private val logger = LoggerFactory.getLogger(javaClass)
    
    private fun getRequestPath(request: WebRequest): String {
        return request.getDescription(false).removePrefix("uri=")
    }

    @ExceptionHandler(BadCredentialsException::class)
    fun handleBadCredentialsException(ex: BadCredentialsException, request: WebRequest): ResponseEntity<ErrorResponse> {
        logger.warn("Authentication Failed: ${ex.message}")
        val errorResponse = ErrorResponse(
            status = HttpStatus.UNAUTHORIZED.value(),
            message = "Authentication Failed: Invalid credentials provided.",
            path = getRequestPath(request)
        )
        return ResponseEntity(errorResponse, HttpStatus.UNAUTHORIZED)
    }

    @ExceptionHandler(MethodArgumentNotValidException::class)
    fun handleValidationExceptions(ex: MethodArgumentNotValidException, request: WebRequest): ResponseEntity<ErrorResponse> {
        logger.warn("Validation error: ${ex.message}")
        
        val errors = ex.bindingResult.fieldErrors.map { 
            "${it.field}: ${it.defaultMessage}" 
        }

        val errorResponse = ErrorResponse(
            status = HttpStatus.BAD_REQUEST.value(),
            message = "Validation failed. Please check your input data.",
            path = getRequestPath(request),
            validationErrors = errors
        )
        return ResponseEntity(errorResponse, HttpStatus.BAD_REQUEST)
    }

    @ExceptionHandler(NoResourceFoundException::class)
    fun handleNoResourceFoundException(ex: NoResourceFoundException, request: WebRequest): ResponseEntity<ErrorResponse> {
        logger.warn("Endpoint not found: ${ex.message}")
        val errorResponse = ErrorResponse(
            status = HttpStatus.NOT_FOUND.value(),
            message = "The requested API endpoint does not exist.",
            path = getRequestPath(request)
        )
        return ResponseEntity(errorResponse, HttpStatus.NOT_FOUND)
    }

    @ExceptionHandler(ResourceNotFoundException::class)
    fun handleResourceNotFoundException(ex: ResourceNotFoundException, request: WebRequest): ResponseEntity<ErrorResponse> {
        logger.warn("Resource not found: ${ex.message}")
        val errorResponse = ErrorResponse(
            status = HttpStatus.NOT_FOUND.value(),
            message = ex.message ?: "Resource could not be found.", // Elvis operator for null safety
            path = getRequestPath(request)
        )
        return ResponseEntity(errorResponse, HttpStatus.NOT_FOUND)
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException::class)
    fun handleHttpRequestMethodNotSupported(ex: HttpRequestMethodNotSupportedException, request: WebRequest): ResponseEntity<ErrorResponse> {
        // [INSTRUCTION_B]
        // This is the key part that leverages Kotlin's null safety.
        // `supportedHttpMethods` is nullable (Set<HttpMethod>?).
        // `?.joinToString()` only executes if the set is not null.
        // The Elvis operator `?:` provides a default value if it is null.
        // This completely prevents a NullPointerException.
        // [INSTRUCTION_E]
        val supportedMethodsString = ex.supportedHttpMethods
            ?.takeIf { it.isNotEmpty() } // Process only if not empty
            ?.joinToString(", ") { it.name }
            ?.let { "[$it]" } // Wrap in brackets if methods exist
            ?: "Not specified"

        val errorMessage = "Method '${ex.method}' is not supported for this request. Supported methods are: $supportedMethodsString"
        logger.warn("Invalid HTTP method for ${getRequestPath(request)}: $errorMessage")
        
        val errorResponse = ErrorResponse(
            status = HttpStatus.METHOD_NOT_ALLOWED.value(),
            message = errorMessage,
            path = getRequestPath(request)
        )

        val headers = HttpHeaders()
        // The `let` scope function provides a safe way to set the header only if `supportedHttpMethods` is not null.
        ex.supportedHttpMethods?.let { headers.allow = it }
        
        return ResponseEntity(errorResponse, headers, HttpStatus.METHOD_NOT_ALLOWED)
    }

    @ExceptionHandler(DataIntegrityViolationException::class)
    fun handleDataIntegrityViolation(ex: DataIntegrityViolationException, request: WebRequest): ResponseEntity<ErrorResponse> {
        logger.warn("Data integrity violation: ${ex.rootCause?.message ?: ex.message}")
        val errorResponse = ErrorResponse(
            status = HttpStatus.CONFLICT.value(),
            message = "A resource with the same unique data already exists. Please check your input.",
            path = getRequestPath(request)
        )
        return ResponseEntity(errorResponse, HttpStatus.CONFLICT)
    }
    
    @ExceptionHandler(Exception::class)
    fun handleGlobalException(ex: Exception, request: WebRequest): ResponseEntity<ErrorResponse> {
        logger.error("An unexpected error occurred: ${ex.message}", ex)
        val errorResponse = ErrorResponse(
            status = HttpStatus.INTERNAL_SERVER_ERROR.value(),
            message = "An unexpected internal server error occurred. Please contact support.",
            path = getRequestPath(request)
        )
        return ResponseEntity(errorResponse, HttpStatus.INTERNAL_SERVER_ERROR)
    }
}