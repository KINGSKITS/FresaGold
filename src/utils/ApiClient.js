const { request } = require('playwright');

class ApiClient {
  constructor(context) {
    this.context = context;
  }

  static async create(baseURL) {
    const context = await request.newContext({ baseURL });
    return new ApiClient(context);
  }

  get(url, options) {
    return this.context.get(url, options);
  }

  post(url, options) {
    return this.context.post(url, options);
  }

  put(url, options) {
    return this.context.put(url, options);
  }

  patch(url, options) {
    return this.context.patch(url, options);
  }

  delete(url, options) {
    return this.context.delete(url, options);
  }

  dispose() {
    return this.context.dispose();
  }
}

module.exports = ApiClient;
