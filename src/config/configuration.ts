export default () => ({
  port: parseInt(process.env.PORT || '3001', 10),
  database: { url: process.env.DATABASE_URL },
  redis: { url: process.env.REDIS_URL },
  jwt: { secret: process.env.JWT_SECRET || 'dev_secret' },
  anthropic: { apiKey: process.env.ANTHROPIC_API_KEY },
  facebook: {
    appSecret: process.env.FACEBOOK_APP_SECRET,
    pageAccessToken: process.env.FACEBOOK_PAGE_ACCESS_TOKEN,
    verifyToken: process.env.FACEBOOK_VERIFY_TOKEN,
  },
  ghn: { token: process.env.GHN_TOKEN, shopId: process.env.GHN_SHOP_ID },
  ghtk: { token: process.env.GHTK_TOKEN },
  jnt: { token: process.env.JNT_TOKEN },
  vnpay: { tmnCode: process.env.VNPAY_TMN_CODE, hashSecret: process.env.VNPAY_HASH_SECRET },
  momo: {
    partnerCode: process.env.MOMO_PARTNER_CODE,
    accessKey: process.env.MOMO_ACCESS_KEY,
    secretKey: process.env.MOMO_SECRET_KEY,
  },
  auth: {
    users: JSON.parse(process.env.AUTH_USERS || '[{"username":"admin","password":"admin123","role":"admin"}]'),
  },
});
