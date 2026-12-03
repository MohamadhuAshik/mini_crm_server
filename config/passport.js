const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const userModel = require("../models/userModel")
require("dotenv").config()


passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: process.env.GOOGLE_CALLBACK_URL
        },

        async (accessToken, refreshToken, profile, done) => {
            try {
                const email = profile.emails?.[0]?.value;

                if (!email) {
                    return done(null, false);
                }

                let user = await userModel.findOne({
                    googleId: profile.id
                });

                if (!user) {
                    user = await userModel.findOne({ email });
                }

                if (!user) {
                    user = await userModel.create({
                        name: profile.displayName,
                        email,
                        googleId: profile.id,
                        profileImage: profile.photos?.[0]?.value,
                        authProvider: "google"
                    });
                } else {
                    user.googleId = profile.id;
                    user.profileImage = profile.photos?.[0]?.value;
                    await user.save();
                }

                return done(null, user);

            } catch (error) {
                return done(error, null);
            }
        }
    )
);

module.exports = passport;




