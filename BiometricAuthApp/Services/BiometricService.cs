namespace BiometricAuthApp.Services
{
    using BiometricAuthApp.Models;
    using Microsoft.JSInterop;
    using System.Threading.Tasks;

    public class BiometricService
    {
        private readonly IJSRuntime _jsRuntime;

        public BiometricService(IJSRuntime jsRuntime)
        {
            _jsRuntime = jsRuntime;
        }

        public async Task<BiometricResult> CheckSupportAsync()
        {
            try
            {
                return await _jsRuntime.InvokeAsync<BiometricResult>("biometricAuth.checkSupport");
            }
            catch (Exception ex)
            {
                return new BiometricResult
                {
                    Success = false,
                    Message = $"Error checking support: {ex.Message}"
                };
            }
        }

        public async Task<BiometricResult> RegisterAsync(string username)
        {
            try
            {
                return await _jsRuntime.InvokeAsync<BiometricResult>("biometricAuth.register", username);
            }
            catch (Exception ex)
            {
                return new BiometricResult
                {
                    Success = false,
                    Message = $"Registration error: {ex.Message}"
                };
            }
        }

        public async Task<BiometricResult> AuthenticateAsync()
        {
            try
            {
                return await _jsRuntime.InvokeAsync<BiometricResult>("biometricAuth.authenticate");
            }
            catch (Exception ex)
            {
                return new BiometricResult
                {
                    Success = false,
                    Message = $"Authentication error: {ex.Message}"
                };
            }
        }
    }
}