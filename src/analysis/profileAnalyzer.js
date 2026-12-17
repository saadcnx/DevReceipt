(function (root) {
  const ns = (root.DevReceipt = root.DevReceipt || {});

  function analyzeProfile(profile) {
    const createdAt = profile.created_at ? new Date(profile.created_at) : new Date();
    const years = Math.max(
      0,
      (Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
    );

    const followers = Number(profile.followers) || 0;
    const following = Number(profile.following) || 0;
    const followerRatio = following > 0 ? followers / following : followers;
    const bioText = (profile.bio || "").trim();

    return {
      username: profile.login || "anonymous",
      displayName: (profile.name || profile.login || "Mystery Coder").trim(),
      accountYears: Number(years.toFixed(1)),
      followers,
      following,
      followerRatio,
      publicRepos: Number(profile.public_repos) || 0,
      publicGists: Number(profile.public_gists) || 0,
      hasBio: bioText.length > 0,
      bioLength: bioText.length,
      hireable: Boolean(profile.hireable),
      hasCompany: Boolean((profile.company || "").trim())
    };
  }

  ns.analysis = Object.assign(ns.analysis || {}, { analyzeProfile });
})(window);