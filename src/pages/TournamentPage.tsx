// src/pages/TournamentPage.tsx

import React, { useState, useEffect } from "react"; // Added useEffect
import { useParams } from "react-router-dom";
import {
  Box,
  Typography,
  List,
  ListItem,
  Grid,
  Paper,
  Select,
  MenuItem,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  styled,
  Container,
  CircularProgress,
  IconButton,
  TextField,
} from "@mui/material";
import SettingsIcon from "@mui/icons-material/Settings";
import EditIcon from "@mui/icons-material/Edit";

// Import shared components
import Wrapper from "../components/Wrapper";
import Header from "../components/Header";

// Import custom hook for tournament data
import { useTournamentData } from "../components/hooks/TournamentDataHooks";

// Import utility helpers
import {
  getRobotName,
  formatRoundString,
  formatTime,
  formatMatchOption,
  sortMatchesByTime,
} from "../components/utils/MatchHelpers";

// Styled components for better aesthetics
const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2),
  borderRadius: theme.spacing(1),
  marginBottom: theme.spacing(2),
}));

const BoldTypography = styled(Typography)({
  fontWeight: "bold",
});

// Styled Box to mimic the appearance of a disabled Select for view-only mode
const ViewOnlySelectBox = styled(Box)(({ theme }) => ({
  border: `1px solid ${theme.palette.action.disabled}`,
  borderRadius: theme.shape.borderRadius,
  padding: theme.spacing(1.5),
  minHeight: "56px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  minWidth: 200,
}));

/**
 * The TournamentPage component displays details for a specific tournament,
 * including match lists, robot timers, and match queue management.
 * It provides view-only access for logged-out users and edit access for authorized users.
 */
const TournamentPage = () => {
  const {
    tournamentId,
    tournamentName,
    challongeIdentifier,
    tournamentState,
    robots,
    matches,
    availableMatches,
    selectedMatchId,
    onDeckMatchId,
    queueingMatchId,
    loading,
    error,
    isAuthorized,
    timerGreenThresholdMinutes,
    youtubeStreamLink,
    reportWinner,
    updateSelectedMatch,
    updateOnDeckMatch,
    updateQueueingMatch,
    updateTournamentSettings,
    resumeRobotTimer,
  } = useTournamentData();

  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [winnerId, setWinnerId] = useState<number | null>(null);

  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
  const [currentTimerThreshold, setCurrentTimerThreshold] = useState<number>(
    timerGreenThresholdMinutes
  );
  const [youtubeStreamLinkInput, setYoutubeStreamLinkInput] = useState<string>(
    youtubeStreamLink || ""
  )

  const [resumeTimerDialogOpen, setResumeTimerDialogOpen] = useState(false);
  const [selectedRobotForResume, setSelectedRobotForResume] = useState<
    number | null
  >(null);
  const [resumeMinutesInput, setResumeMinutesInput] = useState<string>("");

  // --- Define match objects here ---
  const selectedMatch = matches.find((match) => match.id === selectedMatchId);
  const onDeckMatch = matches.find((match) => match.id === onDeckMatchId);
  const queueingMatch = matches.find((match) => match.id === queueingMatchId);

  useEffect(() => {
    setCurrentTimerThreshold(timerGreenThresholdMinutes);
  }, [timerGreenThresholdMinutes]);

  useEffect(() => {
    setYoutubeStreamLinkInput(youtubeStreamLink || "");
  }, [youtubeStreamLink]);

  const handleReportDialogOpen = () => {
    if (isAuthorized && selectedMatchId !== null) {
      setReportDialogOpen(true);
      setWinnerId(null);
    } else {
      console.warn(
        "Cannot open report dialog: Not authorized or no match selected."
      );
    }
  };

  const handleReportDialogClose = () => {
    setReportDialogOpen(false);
    setWinnerId(null);
  };

  const handleReportWinner = async () => {
    if (winnerId !== null) {
      await reportWinner(winnerId);
      handleReportDialogClose();
    }
  };

  const handleSettingsDialogOpen = () => {
    if (isAuthorized) {
      setCurrentTimerThreshold(timerGreenThresholdMinutes);
      setYoutubeStreamLinkInput(youtubeStreamLink || "");
      setSettingsDialogOpen(true);
    } else {
      console.warn("Cannot open settings dialog: Not authorized.");
    }
  };

  const handleSettingsDialogClose = () => {
    setSettingsDialogOpen(false);
  };

  const handleSaveSettings = async () => {
    await updateTournamentSettings({
      timerGreenThresholdMinutes: currentTimerThreshold,
      youtubeStreamLink: youtubeStreamLinkInput.trim() || "",
    });
    handleSettingsDialogClose();
  };

  const handleResumeTimerDialogOpen = (robotId: number) => {
    if (isAuthorized) {
      setSelectedRobotForResume(robotId);
      setResumeMinutesInput("");
      setResumeTimerDialogOpen(true);
    } else {
      console.warn("Cannot open resume timer dialog: Not authorized.");
    }
  };

  const handleResumeTimerDialogClose = () => {
    setResumeTimerDialogOpen(false);
    setSelectedRobotForResume(null);
    setResumeMinutesInput("");
  };

  const handleResumeTimer = async () => {
    if (selectedRobotForResume !== null && resumeMinutesInput.trim() !== "") {
      const minutes = parseInt(resumeMinutesInput, 10);
      if (!isNaN(minutes) && minutes >= 0) {
        await resumeRobotTimer(selectedRobotForResume, minutes);
        handleResumeTimerDialogClose();
      } else {
        alert("Please enter a valid number of minutes.");
      }
    }
  };

  const sortedAvailableMatches = sortMatchesByTime(availableMatches, robots);

  if (loading) {
    return (
      <>
        <Header />
        <Container maxWidth={false}>
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            minHeight="50vh"
          >
            <CircularProgress />
            <Typography variant="h6" sx={{ ml: 2 }}>
              Loading tournament data...
            </Typography>
          </Box>
        </Container>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header />
        <Container maxWidth={false}>
          <Typography
            variant="h5"
            color="error"
            gutterBottom
            sx={{ marginTop: 2 }}
          >
            Error loading tournament: {error}
          </Typography>
        </Container>
      </>
    );
  }

  return (
    <>
      <Header />
      <Container maxWidth={false}>
        <Grid
          container
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <Box display="flex" alignItems="center">
            <Typography variant="h4" gutterBottom sx={{ marginTop: 2, mr: 1 }}>
              {tournamentName || "Tournament"}
            </Typography>
            {isAuthorized && (
              <IconButton
                onClick={handleSettingsDialogOpen}
                size="small"
                sx={{ mt: 1 }}
              >
                <SettingsIcon fontSize="small" />
              </IconButton>
            )}
          </Box>
          {tournamentId && (
            <Typography variant="h6" gutterBottom sx={{ marginTop: 2 }}>
              app.bcrcbots.com/tournament/<b>{tournamentId}</b>
            </Typography>
          )}
        </Grid>

        <Grid container spacing={2}>
          <Grid item xs="auto">
            <StyledPaper>
              <BoldTypography variant="h6" gutterBottom>
                Match List
              </BoldTypography>
              <List>
                {matches.map((match) => {
                  const player1Name = getRobotName(robots, match.player1_id);
                  const player2Name = getRobotName(robots, match.player2_id);
                  const winnerName = match.winner_id
                    ? getRobotName(robots, match.winner_id)
                    : null;
                  const roundString = formatRoundString(match.round);

                  return (
                    <ListItem key={match.id}>
                      <Box display="flex" alignItems="center" width="100%">
                        <BoldTypography>{roundString}:  </BoldTypography>
                        <Typography sx={{ flexGrow: 1 }}>
                          {winnerName === player1Name ? (
                            <span style={{ color: "#fcaf40" }}>
                              {player1Name}
                            </span>
                          ) : (
                            player1Name
                          )}{" "}
                          ᵛˢ{" "}
                          {winnerName === player2Name ? (
                            <span style={{ color: "#fcaf40" }}>
                              {player2Name}
                            </span>
                          ) : (
                            player2Name
                          )}
                        </Typography>
                      </Box>
                    </ListItem>
                  );
                })}
              </List>
            </StyledPaper>
          </Grid>

          <Grid item xs>
            <StyledPaper>
              <Box display="flex" flexDirection="column" alignItems="center">
                <Box
                  display="flex"
                  flexDirection="row"
                  alignItems="flex-start"
                  justifyContent="center"
                  flexWrap="wrap"
                  gap={2}
                  marginBottom={2}
                >
                  <Box
                    display="flex"
                    flexDirection="column"
                    alignItems="center"
                  >
                    <BoldTypography variant="h6" gutterBottom>
                      Current Match
                    </BoldTypography>
                    {isAuthorized ? (
                      <Select
                        value={selectedMatchId === null ? "" : selectedMatchId}
                        onChange={(e) =>
                          updateSelectedMatch(
                            e.target.value === ""
                              ? null
                              : (e.target.value as number)
                          )
                        }
                        displayEmpty
                        sx={{ minWidth: 200 }}
                      >
                        <MenuItem value="">
                          <em>None</em>
                        </MenuItem>
                        {sortedAvailableMatches.map((match) => (
                          <MenuItem key={match.id} value={match.id}>
                            {formatMatchOption(match, robots)}
                          </MenuItem>
                        ))}
                      </Select>
                    ) : (
                      <ViewOnlySelectBox>
                        <Typography variant="body1">
                          {selectedMatch
                            ? formatMatchOption(selectedMatch, robots)
                            : "None Selected"}
                        </Typography>
                      </ViewOnlySelectBox>
                    )}
                    {isAuthorized && (
                      <Button
                        variant="contained"
                        color="primary"
                        onClick={handleReportDialogOpen}
                        disabled={!selectedMatchId}
                        sx={{ mt: 1 }}
                      >
                        Report Result
                      </Button>
                    )}
                  </Box>

                  <Box
                    display="flex"
                    flexDirection="column"
                    alignItems="center"
                  >
                    <BoldTypography variant="h6" gutterBottom>
                      On Deck
                    </BoldTypography>
                    {isAuthorized ? (
                      <Select
                        value={onDeckMatchId === null ? "" : onDeckMatchId}
                        onChange={(e) =>
                          updateOnDeckMatch(
                            e.target.value === ""
                              ? null
                              : (e.target.value as number)
                          )
                        }
                        displayEmpty
                        sx={{ minWidth: 200 }}
                      >
                        <MenuItem value="">
                          <em>None</em>
                        </MenuItem>
                        {sortedAvailableMatches.map((match) => (
                          <MenuItem key={match.id} value={match.id}>
                            {formatMatchOption(match, robots)}
                          </MenuItem>
                        ))}
                      </Select>
                    ) : (
                      <ViewOnlySelectBox>
                        <Typography variant="body1">
                          {onDeckMatch
                            ? formatMatchOption(onDeckMatch, robots)
                            : "None Selected"}
                        </Typography>
                      </ViewOnlySelectBox>
                    )}
                  </Box>

                  <Box
                    display="flex"
                    flexDirection="column"
                    alignItems="center"
                  >
                    <BoldTypography variant="h6" gutterBottom>
                      Queueing
                    </BoldTypography>
                    {isAuthorized ? (
                      <Select
                        value={queueingMatchId === null ? "" : queueingMatchId}
                        onChange={(e) =>
                          updateQueueingMatch(
                            e.target.value === ""
                              ? null
                              : (e.target.value as number)
                          )
                        }
                        displayEmpty
                        sx={{ minWidth: 200 }}
                      >
                        <MenuItem value="">
                          <em>None</em>
                        </MenuItem>
                        {sortedAvailableMatches.map((match) => (
                          <MenuItem key={match.id} value={match.id}>
                            {formatMatchOption(match, robots)}
                          </MenuItem>
                        ))}
                      </Select>
                    ) : (
                      <ViewOnlySelectBox>
                        <Typography variant="body1">
                          {queueingMatch
                            ? formatMatchOption(queueingMatch, robots)
                            : "None Selected"}
                        </Typography>
                      </ViewOnlySelectBox>
                    )}
                  </Box>
                </Box>

                {challongeIdentifier && (
                  <Box sx={{ width: "100%", height: "1000px" }}>
                    <iframe
                      src={`https://challonge.com/${challongeIdentifier}/module`}
                      width="100%"
                      height="100%"
                      frameBorder="0"
                      scrolling="auto"
                      title="Challonge Tournament"
                    ></iframe>
                  </Box>
                )}
              </Box>
            </StyledPaper>
          </Grid>

          <Grid item xs="auto">
            <StyledPaper>
              <BoldTypography variant="h6" gutterBottom>
                Robot Timers
              </BoldTypography>
              <List>
                {robots.map((robot) => (
                  <ListItem key={robot.challongeId}>
                    <Box display="flex" alignItems="center" width="100%">
                      <Box sx={{ flexGrow: 1 }}>
                        <BoldTypography variant="subtitle1">
                          {robot.name}
                        </BoldTypography>
                        <Typography
                          variant="body2"
                          style={{
                            color:
                              tournamentState === "complete"
                                ? "inherit"
                                : robot.timeSinceLastMatch !== undefined &&
                                  robot.timeSinceLastMatch >
                                    timerGreenThresholdMinutes * 60 * 1000
                                ? "lightgreen"
                                : "inherit",
                          }}
                        >
                          {tournamentState === "complete"
                            ? "--:--"
                            : robot.timeSinceLastMatch !== undefined &&
                              robot.lastMatch !== null
                            ? formatTime(robot.timeSinceLastMatch)
                            : "--:--"}
                        </Typography>
                      </Box>
                      {isAuthorized && (
                        <IconButton
                          size="small"
                          onClick={() =>
                            handleResumeTimerDialogOpen(robot.challongeId)
                          }
                          sx={{ ml: 1 }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      )}
                    </Box>
                  </ListItem>
                ))}
              </List>
            </StyledPaper>
          </Grid>
        </Grid>

        {isAuthorized && (
          <Dialog open={reportDialogOpen} onClose={handleReportDialogClose}>
            <DialogTitle>Report Winner</DialogTitle>
            <DialogContent>
              <Typography>Select the winner for the current match:</Typography>
              <List>
                {selectedMatchId !== null && robots.length > 0 ? (
                  (() => {
                    const currentMatch = matches.find(
                      (m) => m.id === selectedMatchId
                    );
                    if (!currentMatch)
                      return <Typography>Match not found.</Typography>;

                    const participants = robots.filter(
                      (robot) =>
                        robot.challongeId === currentMatch.player1_id ||
                        robot.challongeId === currentMatch.player2_id
                    );

                    return participants.map((robot) => (
                      <ListItem
                        key={robot.challongeId}
                        button
                        onClick={() => setWinnerId(robot.challongeId)}
                        style={{
                          color:
                            winnerId === robot.challongeId ? "cyan" : "inherit",
                        }}
                      >
                        {robot.name}
                      </ListItem>
                    ));
                  })()
                ) : (
                  <Typography>Select a match first.</Typography>
                )}
              </List>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleReportDialogClose}>Cancel</Button>
              <Button
                variant="contained"
                color="primary"
                onClick={handleReportWinner}
                disabled={winnerId === null}
              >
                Report
              </Button>
            </DialogActions>
          </Dialog>
        )}

        {isAuthorized && (
          <Dialog open={settingsDialogOpen} onClose={handleSettingsDialogClose}>
            <DialogTitle>Tournament Settings</DialogTitle>
            <DialogContent>
              <TextField
                label="Minutes before timer turns green"
                type="number"
                value={currentTimerThreshold}
                onChange={(e) =>
                  setCurrentTimerThreshold(parseInt(e.target.value, 10) || 0)
                }
                fullWidth
                margin="normal"
                variant="outlined"
                sx={{ mb: 2 }}
              />
              <TextField
                label="YouTube stream URL"
                type="string"
                value={youtubeStreamLinkInput}
                onChange={(e) =>
                  setYoutubeStreamLinkInput(e.target.value.trim())
                }
                fullWidth
                margin="normal"
                variant="outlined"
                sx={{ mb: 2 }}
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={handleSettingsDialogClose}>Cancel</Button>
              <Button
                variant="contained"
                color="primary"
                onClick={handleSaveSettings}
              >
                Save
              </Button>
            </DialogActions>
          </Dialog>
        )}

        {isAuthorized && (
          <Dialog
            open={resumeTimerDialogOpen}
            onClose={handleResumeTimerDialogClose}
          >
            <DialogTitle>
              Resume Timer for {getRobotName(robots, selectedRobotForResume)}
            </DialogTitle>
            <DialogContent>
              <Typography gutterBottom>
                Enter the number of minutes ago to resume the timer from.
              </Typography>
              <TextField
                label="Minutes Ago"
                type="number"
                value={resumeMinutesInput}
                onChange={(e) => setResumeMinutesInput(e.target.value)}
                fullWidth
                margin="normal"
                variant="outlined"
                inputProps={{ min: "0" }}
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={handleResumeTimerDialogClose}>Cancel</Button>
              <Button
                variant="contained"
                color="primary"
                onClick={handleResumeTimer}
                disabled={resumeMinutesInput.trim() === ""}
              >
                Resume
              </Button>
            </DialogActions>
          </Dialog>
        )}
      </Container>
    </>
  );
};

export default TournamentPage;
