import axios from 'axios';
import { OAuth42User } from '../types';

export class OAuthService {
  private clientId: string;
  private clientSecret: string;
  private callbackUrl: string;
  private authorizeUrl: string;
  private tokenUrl: string;
  private apiUrl: string;

  constructor() {
    this.clientId = process.env.OAUTH_CLIENT_ID!;
    this.clientSecret = process.env.OAUTH_CLIENT_SECRET!;
    this.callbackUrl = process.env.OAUTH_CALLBACK_URL!;
    this.authorizeUrl = process.env.OAUTH_AUTHORIZE_URL!;
    this.tokenUrl = process.env.OAUTH_TOKEN_URL!;
    this.apiUrl = process.env.OAUTH_API_URL!;
  }

  getAuthorizationUrl(state: string): string {
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.callbackUrl,
      response_type: 'code',
      scope: 'public',
      state: state,
    });

    return `${this.authorizeUrl}?${params.toString()}`;
  }

  async getAccessToken(code: string): Promise<string> {
    try {
      const response = await axios.post(this.tokenUrl, {
        grant_type: 'authorization_code',
        client_id: this.clientId,
        client_secret: this.clientSecret,
        code: code,
        redirect_uri: this.callbackUrl,
      });

      return response.data.access_token;
    } catch (error: any) {
      console.error('Error getting access token:', error.response?.data || error.message);
      throw new Error('Failed to get access token from 42 API');
    }
  }

  async getUserInfo(accessToken: string): Promise<OAuth42User> {
    try {
      const response = await axios.get(`${this.apiUrl}/me`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      return response.data;
    } catch (error: any) {
      console.error('Error getting user info:', error.response?.data || error.message);
      throw new Error('Failed to get user info from 42 API');
    }
  }
}

export default new OAuthService();
