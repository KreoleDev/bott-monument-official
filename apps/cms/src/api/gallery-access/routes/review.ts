// Approve / decline page linked from the admin notification email. The secret token
// in the link is the credential, so these routes need no Strapi login.
export default {
  routes: [
    {
      method: "GET",
      path: "/gallery-access/review",
      handler: "review.show",
      config: { auth: false },
    },
    {
      method: "POST",
      path: "/gallery-access/review",
      handler: "review.decide",
      config: { auth: false },
    },
  ],
};
