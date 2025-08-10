import {
  Typography,
  Button,
  TextField,
  Grid,
  Divider,
  Box,
  styled,
  keyframes,
} from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import routes from "../routes";
import Wrapper from "../components/Wrapper";
import Header from "../components/Header";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { useState, useEffect } from "react";

const Home = () => {
  const [user, setUser] = useState<any>(null);
  const [tournamentId, setTournamentId] = useState("");
  const auth = getAuth();
  const navigate = useNavigate();

  useEffect(() => {
    onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser(user);
      } else {
        setUser(null);
      }
    });
  }, [auth]);

  const handleTournamentIdChange = (event: any) => {
    setTournamentId(event.target.value);
  };

  const handleJoinTournament = () => {
    if (tournamentId) {
      navigate(`/tournament/${tournamentId}`);
    }
  };

  const BackgroundAnimation = styled("div")({
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    background:
      "linear-gradient(45deg, rgba(10, 10, 40, 0.7), rgba(10, 40, 40, 0.7), rgba(10, 40, 10, 0.7))",
    backgroundSize: "400% 400%",
    animation: "gradient 15s ease infinite",
    zIndex: -1,
  });

  const wavyLinesAnimation = keyframes`
  0% {
    transform: translate(-50%, -50%) rotate(0deg);
  }
  100% {
    transform: translate(-50%, -50%) rotate(360deg);
  }
`;

  const WavyLines = styled("div")({
    position: "fixed",
    top: "50%",
    left: "50%",
    width: "200px",
    height: "200px",
    borderRadius: "50%",
    border: "2px dashed rgba(255, 255, 255, 0.1)",
    animation: `${wavyLinesAnimation} 40s linear infinite`,
    zIndex: -1,
    "&:before": {
      content: '""',
      position: "absolute",
      top: "-10px",
      left: "-10px",
      right: "-10px",
      bottom: "-10px",
      border: "2px dashed rgba(255, 255, 255, 0.1)",
      borderRadius: "50%",
      animation: `${wavyLinesAnimation} 30s linear infinite reverse`,
    },
  });

  return (
    <>
      <BackgroundAnimation />
      <WavyLines />
      <Header />
      <Wrapper>
        <Grid
          container
          spacing={2}
          alignItems="center"
          justifyContent="center"
          style={{ height: "calc(100vh - 64px)" }}
        >
          <Grid item xs={12} md={6}>
            <Box textAlign="center">
              {/* Placeholder Image */}
              <img
                src="https://lh3.googleusercontent.com/fife/ALs6j_FeuEp3jsPbf2Op0S1xKAcsHg_gqX5Ri9WH_K6od2G75dfNLln9FIqZITnx6QG74pVS9ryMnFrLiUfkKpCc8_TqUALuhAG4YC2Mqc9xM9QBqSSE4jnWCZQf9N1L2_BDfjkvikDfO5juiawDmSiVEPiVhuI0u3ILX1KHvDPx5U-RSLvY8a661AeKNYAEb0fqaT9mwlX7X8LhZM4A8IwP7FEtUbBWdSDJMNUs-78iZOy_a8WLB8xjJy62icw-cWkqwsqYDTAnwqNFiTym_btpKP7ClWaVC4m26hh5ekAwI2H34sdyc_aMEJRRh3AE5dOjrFkGclir5BoJO4kJMqPcU5Sf-G8h9SklZrGLX7K5lvmMRNBl3s3FwcMZiOcbkVIIG8Q65PHmVZZ8uGmXATWyLB-uz93os6JDOlbQXm1hGL1rxEx6Ws4u9QTIm0JMNAyaeQQneJs6GgOU_dOEzRrvMQ7Gcyb-XtjL5nI5dVBcZELpJfa8k2abH8Mjpt9OQFKRYPdzNhIMAFnbRIJmodN_YhBRp4hHbn7SHH4uSkVLUqw4IPtPzTgQiJT4ZIyt6VL38EQZ_9NxgU2NCNDIcSVWkZolvgBiriM-7VdapPBG8y5IOZybMq-RHS7LqKYwjAJN4s0BE6gJserm_iI0S4v_mWUsVA6Bn7ncrMq67tBa4cTHJs06K3qWHeaA-3PCqJPDLauVKDAshiZJcdzLNpnCNLr9JopDWdndozXwtXNJOBr5dvL9LQOfXMKdP229R9XH9U05jbkxk7JyYHU-7E5ZGMk9YOqariSKFVyTHOS7TbumI7O7Mi2OuOD5wPRfW3bfDyRQzFuP2K5212A814TR9Ebs-T96U4AsF2JHdmzdUinqrYzSwnu-wf-5_NeJ5BWfgM_Ej5GX-cXYetlpJssH2iYCzGoGyAe1moIlAlz2lw3pMjHE1NeNHoD7VIwPaHB-Mdl9j2-o88Rnjy-DRbBbMSWnA-kQNnLBu2KPn_4r96aN6e-w84Q37vgNmsj6WVZ7QxNwHSlOWCoW2-wpHVUejSuWD-ol6n3vCjHMGLZNOBuiVEriL8srjt3Gh6hWv3LLWvljBeebWzT4laM-2yHQKOgMKm6rrA-lvly_IassTKc9zweVKXnA1BzIpmDgrK26VRPLtzQmAIdpeA7QThzrrGj_qX09bWFNqc5HsN4RxSWBNTKe4G18shiM85H4jS1a5ViSWcOWXxGdcjQp6WHrVAZyUtb6-HITyUq6Vu6ZTh-CZ8h9rmivX38BuDY__l9qRwaloZ5xGhFccz5M4CoUPJfRGrOJVy3BRgYgY0c3HkFqT-EOiRa2tKL8qsSZu0WmadQMEXSwM-_jz5XgQJZxTNDJFncaEoISj4N7T5zATKL9SC6EfXhbU-ibwcM0Aut1wNLOMkoXLUDWbHNHnEoDyRAiYilmg5S56wYi7zryJRWlXgmHbwrTJj7UBxSRbSozt3bJLYC1pk1fTadSEZuvHG_PfLsWyCbpo4Zlc0kNlsr2VIwZiJWcYFQTNFuou_6MLl9SWp_Lz8KGo2Agu47J8KnwwrJ5PfDEFm2b0yvh5Ib6yfwDZAvUo_MTuLIBL8WHBAWSIFqPs25teJmMB7aQDqpqzHMoHRdqPDIx4RNtOClgQ47u75Rz4iQO2kKVYB_TbBKmeBGWq_hBL9k0U-DiEEGGjzzIiNTFvjBQrwnvJnvvKTNNuDqq7sHDUrO7fgT59VjwG5EKTafAo_bmaC7lS8N3FsBtJHZD=w3841-h1969?auditContext=prefetch"
                height="50px"
                alt="BCRC Logo"
              />
              <Typography variant="h4" fontWeight="bold">
                Queueing
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box display="flex" alignItems="center">
              <TextField
                label="Enter tournament ID"
                variant="outlined"
                fullWidth
                value={tournamentId}
                onChange={handleTournamentIdChange}
                onKeyPress={(event) => {
                  if (event.key === "Enter") {
                    handleJoinTournament();
                  }
                }}
              />
              <Button
                variant="contained"
                color="primary"
                onClick={handleJoinTournament}
                style={{ marginLeft: "10px" }}
              >
                Enter
              </Button>
            </Box>
            <Divider style={{ margin: "20px 0" }} />
            <Box>
              <Typography variant="subtitle1">
                {/* Placeholder Description */}
                The timer-integrated queueing solution for combat robotics tournaments
                <ul>
                  <li>Automatically sets and resets timers for each robot after each match</li>
                  <li>Set On Deck and Queueing matches for participants to see</li>
                  <li>Integrated with Challonge for familiar feel & functionality</li>
                </ul>
              </Typography>
            </Box>
            <Divider style={{ margin: "20px 0" }} />
            <Box textAlign="center">
            {user && (
              <Button
                color="secondary"
                component={Link}
                to={routes.dashboard}
                variant="outlined"
                fullWidth
                style={{ marginBottom: "10px" }}
              >
                Dashboard
              </Button>
            )}
            <Link to={routes.howtouse} style={{ color: "inherit" }}>
              How to use
            </Link>
          </Box>
          </Grid>
        </Grid>
      </Wrapper>
    </>
  );
};

export default Home;
