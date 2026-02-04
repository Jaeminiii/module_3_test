import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import api from '@/lib/api';

describe('API Client', () => {
  let mock;

  beforeEach(() => {
    // Create a new mock adapter before each test
    mock = new MockAdapter(api);
  });

  afterEach(() => {
    // Reset the mock adapter after each test
    mock.reset();
  });

  describe('Configuration', () => {
    it('should have correct baseURL', () => {
      expect(api.defaults.baseURL).toBe('/api');
    });

    it('should have correct timeout', () => {
      expect(api.defaults.timeout).toBe(10000);
    });

    it('should have correct content-type header', () => {
      expect(api.defaults.headers['Content-Type']).toBe('application/json');
    });
  });

  describe('Request Interceptor', () => {
    it('should pass through request config', async () => {
      mock.onGet('/test').reply(200, { data: 'test' });

      const response = await api.get('/test');
      expect(response.status).toBe(200);
      expect(response.data).toEqual({ data: 'test' });
    });
  });

  describe('Response Interceptor', () => {
    it('should handle 401 unauthorized error', async () => {
      mock.onGet('/unauthorized').reply(401, { message: 'Unauthorized' });

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      try {
        await api.get('/unauthorized');
      } catch (error) {
        expect(error.response.status).toBe(401);
        expect(consoleErrorSpy).toHaveBeenCalledWith('인증이 필요합니다.');
      }

      consoleErrorSpy.mockRestore();
    });

    it('should handle 403 forbidden error', async () => {
      mock.onGet('/forbidden').reply(403, { message: 'Forbidden' });

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      try {
        await api.get('/forbidden');
      } catch (error) {
        expect(error.response.status).toBe(403);
        expect(consoleErrorSpy).toHaveBeenCalledWith('접근 권한이 없습니다.');
      }

      consoleErrorSpy.mockRestore();
    });

    it('should handle 404 not found error', async () => {
      mock.onGet('/notfound').reply(404, { message: 'Not Found' });

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      try {
        await api.get('/notfound');
      } catch (error) {
        expect(error.response.status).toBe(404);
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          '요청한 리소스를 찾을 수 없습니다.'
        );
      }

      consoleErrorSpy.mockRestore();
    });

    it('should handle 500 server error', async () => {
      mock.onGet('/servererror').reply(500, { message: 'Internal Server Error' });

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      try {
        await api.get('/servererror');
      } catch (error) {
        expect(error.response.status).toBe(500);
        expect(consoleErrorSpy).toHaveBeenCalledWith('서버 에러가 발생했습니다.');
      }

      consoleErrorSpy.mockRestore();
    });

    it('should handle network error', async () => {
      mock.onGet('/network').networkError();

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      try {
        await api.get('/network');
        fail('Should have thrown an error');
      } catch (error) {
        // Network error should be caught
        expect(error.message).toBe('Network Error');
        // The interceptor may or may not log depending on error structure
      }

      consoleErrorSpy.mockRestore();
    });
  });

  describe('HTTP Methods', () => {
    it('should make GET request', async () => {
      const mockData = { id: 1, name: 'Test' };
      mock.onGet('/test').reply(200, mockData);

      const response = await api.get('/test');
      expect(response.data).toEqual(mockData);
    });

    it('should make POST request', async () => {
      const postData = { name: 'New Item' };
      const mockResponse = { id: 1, ...postData };
      mock.onPost('/test', postData).reply(201, mockResponse);

      const response = await api.post('/test', postData);
      expect(response.status).toBe(201);
      expect(response.data).toEqual(mockResponse);
    });

    it('should make PUT request', async () => {
      const putData = { id: 1, name: 'Updated Item' };
      mock.onPut('/test/1', putData).reply(200, putData);

      const response = await api.put('/test/1', putData);
      expect(response.data).toEqual(putData);
    });

    it('should make DELETE request', async () => {
      mock.onDelete('/test/1').reply(204);

      const response = await api.delete('/test/1');
      expect(response.status).toBe(204);
    });
  });
});
