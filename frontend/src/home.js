import { useState, useEffect } from "react";
import { makeStyles, withStyles } from "@material-ui/core/styles";
import AppBar from "@material-ui/core/AppBar";
import Toolbar from "@material-ui/core/Toolbar";
import Typography from "@material-ui/core/Typography";
import Container from "@material-ui/core/Container";
import React from "react";
import Card from "@material-ui/core/Card";
import CardContent from "@material-ui/core/CardContent";
import {
  Paper,
  CardActionArea,
  CardMedia,
  Grid,
  TableContainer,
  Table,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
  Button,
  CircularProgress,
  Tabs,
  Tab,
  Box,
  Link,
  ButtonGroup,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from "@material-ui/core";
import image from "./bg.png";
import { DropzoneArea } from 'material-ui-dropzone';
import { common } from '@material-ui/core/colors';
import Clear from '@material-ui/icons/Clear';
import HistoryIcon from '@material-ui/icons/History';
import DeleteIcon from '@material-ui/icons/Delete';
import {
  loadAnalysisHistory,
  saveAnalysisRecord,
  deleteAnalysisRecord,
  clearAnalysisHistory,
  createThumbnailDataUrl,
} from "./historyStorage";
import { getTranslations } from "./translations";




const ColorButton = withStyles((theme) => ({
  root: {
    color: theme.palette.getContrastText(common.white),
    backgroundColor: common.white,
    '&:hover': {
      backgroundColor: '#ffffff7a',
    },
  },
}))(Button);
const axios = require("axios").default;

const useStyles = makeStyles((theme) => ({
  grow: {
    flexGrow: 1,
  },
  clearButton: {
    width: "-webkit-fill-available",
    borderRadius: "15px",
    padding: "15px 22px",
    color: "#000000a6",
    fontSize: "20px",
    fontWeight: 900,
  },
  root: {
    maxWidth: 345,
    flexGrow: 1,
  },
  media: {
    height: 400,
  },
  paper: {
    padding: theme.spacing(2),
    margin: 'auto',
    maxWidth: 500,
  },
  gridContainer: {
    justifyContent: "center",
    padding: "4em 1em 0 1em",
  },
  mainContainer: {
    backgroundImage: `url(${image})`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'center',
    backgroundSize: 'cover',
    minHeight: "93vh",
    height: "auto",
    marginTop: "8px",
    paddingBottom: "3em",
  },
  imageCard: {
    margin: "auto",
    maxWidth: 400,
    height: 500,
    backgroundColor: 'transparent',
    boxShadow: '0px 9px 70px 0px rgb(0 0 0 / 30%) !important',
    borderRadius: '15px',
  },
  imageCardEmpty: {
    height: 'auto',
  },
  noImage: {
    margin: "auto",
    width: 400,
    height: "400 !important",
  },
  input: {
    display: 'none',
  },
  uploadIcon: {
    background: 'white',
  },
  tableContainer: {
    backgroundColor: 'transparent !important',
    boxShadow: 'none !important',
  },
  table: {
    backgroundColor: 'transparent !important',
  },
  tableHead: {
    backgroundColor: 'transparent !important',
  },
  tableRow: {
    backgroundColor: 'transparent !important',
  },
  tableCell: {
    fontSize: '22px',
    backgroundColor: 'transparent !important',
    borderColor: 'transparent !important',
    color: '#000000a6 !important',
    fontWeight: 'bolder',
    padding: '1px 24px 1px 16px',
  },
  tableCell1: {
    fontSize: '14px',
    backgroundColor: 'transparent !important',
    borderColor: 'transparent !important',
    color: '#000000a6 !important',
    fontWeight: 'bolder',
    padding: '1px 24px 1px 16px',
  },
  tableBody: {
    backgroundColor: 'transparent !important',
  },
  text: {
    color: 'white !important',
    textAlign: 'center',
  },
  buttonGrid: {
    maxWidth: "416px",
    width: "100%",
  },
  detail: {
    backgroundColor: 'white',
    display: 'flex',
    justifyContent: 'center',
    flexDirection: 'column',
    alignItems: 'center',
  },
  appbar: {
    background: '#be6a77',
    boxShadow: 'none',
    color: 'white'
  },
  loader: {
    color: '#be6a77 !important',
  },
  guidanceCard: {
    margin: "16px auto 0 auto",
    maxWidth: 720,
    width: "95%",
    borderRadius: "15px",
    backgroundColor: "rgba(255, 255, 255, 0.96)",
    boxShadow: "0px 9px 40px 0px rgb(0 0 0 / 25%) !important",
  },
  disclaimerBox: {
    backgroundColor: "#fff8e1",
    borderLeft: "4px solid #f59e0b",
    padding: "10px 14px",
    marginBottom: "12px",
    borderRadius: "4px",
  },
  guidanceList: {
    paddingLeft: "20px",
    marginTop: "8px",
    marginBottom: "8px",
    lineHeight: 1.6,
  },
  historyContainer: {
    margin: "24px auto 0 auto",
    maxWidth: 900,
    width: "95%",
  },
  historyHeaderCard: {
    borderRadius: "15px",
    backgroundColor: "rgba(255, 255, 255, 0.96)",
    boxShadow: "0px 9px 40px 0px rgb(0 0 0 / 22%) !important",
    marginBottom: "16px",
  },
  historyItemCard: {
    borderRadius: "12px",
    backgroundColor: "rgba(255, 255, 255, 0.96)",
    boxShadow: "0px 6px 24px 0px rgb(0 0 0 / 18%) !important",
    height: "100%",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  },
  historyThumb: {
    width: "100%",
    height: 150,
    objectFit: "cover",
    borderRadius: "8px",
    backgroundColor: "#f3f4f6",
  },
}));
export const ImageUpload = () => {
  const classes = useStyles();
  const [selectedFile, setSelectedFile] = useState();
  const [preview, setPreview] = useState();
  const [data, setData] = useState();
  const [image, setImage] = useState(false);
  const [isLoading, setIsloading] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [language, setLanguage] = useState(() => localStorage.getItem("guidance_lang") || "en");
  const [viewMode, setViewMode] = useState("analyze");
  const [history, setHistory] = useState(() => loadAnalysisHistory());
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [storageWarningKey, setStorageWarningKey] = useState("");
  let confidence = 0;

  const t = getTranslations(language);

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    localStorage.setItem("guidance_lang", lang);
  };

  const getLocalizedClassName = (clsName) => {
    return (t.classes && t.classes[clsName]) || clsName;
  };

  const sendFile = async () => {
    if (selectedFile) {
      let formData = new FormData();
      formData.append("file", selectedFile);
      try {
        let res = await axios({
          method: "post",
          url: process.env.REACT_APP_API_URL,
          data: formData,
        });
        if (res.status === 200) {
          setData(res.data);
          if (res.data && res.data.status === "valid") {
            const thumbnail = await createThumbnailDataUrl(selectedFile);
            const saved = saveAnalysisRecord({
              predictedClass: res.data.class,
              confidence: res.data.confidence,
              thumbnail,
              guidance: res.data.guidance || null,
            });
            setHistory(saved.items);
            if (!saved.ok) {
              setStorageWarningKey("storageLimitWarning");
            } else {
              setStorageWarningKey("");
            }
          }
        }
      } catch (err) {
        setData({
          status: "invalid",
          class: "Unable to Identify",
          confidence: 0,
          message: t.invalidImageMessage,
        });
      } finally {
        setIsloading(false);
      }
    }
  };

  const clearData = () => {
    setData(null);
    setImage(false);
    setSelectedFile(null);
    setPreview(null);
    setActiveTab(0);
    setStorageWarningKey("");
  };

  const handleViewHistoryItem = (record) => {
    setSelectedFile(null);
    setPreview(record.thumbnail || null);
    setImage(Boolean(record.thumbnail));
    setData({
      status: "valid",
      class: record.predictedClass,
      confidence: record.confidence,
      guidance: record.guidance || null,
    });
    setActiveTab(0);
    setViewMode("analyze");
  };

  const handleDeleteHistoryItem = (id) => {
    setHistory(deleteAnalysisRecord(id));
  };

  const handleConfirmClearHistory = () => {
    setHistory(clearAnalysisHistory());
    setClearDialogOpen(false);
  };

  useEffect(() => {
    if (!selectedFile) {
      return;
    }
    const objectUrl = URL.createObjectURL(selectedFile);
    setPreview(objectUrl);
    setIsloading(true);
    sendFile();
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile, sendFile]);

  const onSelectFile = (files) => {
    if (!files || files.length === 0) {
      setSelectedFile(undefined);
      setImage(false);
      setData(undefined);
      return;
    }
    setSelectedFile(files[0]);
    setData(undefined);
    setImage(true);
    setActiveTab(0);
  };

  if (data) {
    confidence = (parseFloat(data.confidence) * 100).toFixed(2);
  }

  const isHindi = language === "hi";
  const historyLabels = t.history;

  return (
    <React.Fragment>
      <AppBar position="static" className={classes.appbar}>
        <Toolbar style={{ flexWrap: "wrap", gap: "8px" }}>
          <Typography className={classes.title} variant="h6" noWrap style={{ flexGrow: 1 }}>
            {t.appTitle}
          </Typography>
          <Box display="flex" alignItems="center" style={{ gap: "8px", flexWrap: "wrap" }}>
            <Button
              color="inherit"
              variant={viewMode === "analyze" ? "outlined" : "text"}
              size="small"
              onClick={() => setViewMode("analyze")}
              style={{ borderColor: "rgba(255,255,255,0.7)", fontWeight: 700 }}
            >
              {t.navAnalyze}
            </Button>
            <Button
              color="inherit"
              variant={viewMode === "history" ? "outlined" : "text"}
              size="small"
              startIcon={<HistoryIcon />}
              onClick={() => setViewMode("history")}
              style={{ borderColor: "rgba(255,255,255,0.7)", fontWeight: 700 }}
            >
              {t.navHistory(history.length)}
            </Button>
            <ButtonGroup size="small" aria-label="app language toggle">
              <Button
                variant={language === "en" ? "contained" : "outlined"}
                onClick={() => handleLanguageChange("en")}
                style={{
                  backgroundColor: language === "en" ? "#fff" : "transparent",
                  color: language === "en" ? "#be6a77" : "#fff",
                  borderColor: "rgba(255,255,255,0.7)",
                }}
              >
                EN
              </Button>
              <Button
                variant={language === "hi" ? "contained" : "outlined"}
                onClick={() => handleLanguageChange("hi")}
                style={{
                  backgroundColor: language === "hi" ? "#fff" : "transparent",
                  color: language === "hi" ? "#be6a77" : "#fff",
                  borderColor: "rgba(255,255,255,0.7)",
                }}
              >
                हिंदी
              </Button>
            </ButtonGroup>
          </Box>
        </Toolbar>
      </AppBar>
      <Container maxWidth={false} className={classes.mainContainer} disableGutters={true}>
        {viewMode === "history" ? (
          <Box className={classes.historyContainer} pt={3}>
            <Card className={classes.historyHeaderCard}>
              <CardContent>
                <Box display="flex" flexWrap="wrap" justifyContent="space-between" alignItems="center" style={{ gap: "12px" }}>
                  <Box>
                    <Typography variant="h6" style={{ fontWeight: 700, color: "#333" }}>
                      {historyLabels.title}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      {historyLabels.subtitle}
                    </Typography>
                  </Box>
                  {history.length > 0 && (
                    <Button
                      variant="outlined"
                      color="secondary"
                      size="small"
                      startIcon={<DeleteIcon />}
                      onClick={() => setClearDialogOpen(true)}
                    >
                      {historyLabels.clearAll}
                    </Button>
                  )}
                </Box>
              </CardContent>
            </Card>

            {history.length === 0 ? (
              <Card className={classes.historyHeaderCard}>
                <CardContent style={{ textAlign: "center", padding: "36px 16px" }}>
                  <HistoryIcon style={{ fontSize: 48, color: "#9ca3af", marginBottom: "8px" }} />
                  <Typography variant="h6" color="textSecondary">
                    {historyLabels.empty}
                  </Typography>
                  <Typography variant="body2" color="textSecondary" style={{ marginTop: "6px" }}>
                    {historyLabels.emptyHint}
                  </Typography>
                </CardContent>
              </Card>
            ) : (
              <Grid container spacing={2}>
                {history.map((item) => (
                  <Grid item xs={12} sm={6} md={4} key={item.id}>
                    <Card className={classes.historyItemCard}>
                      <CardContent>
                        {item.thumbnail && (
                          <img
                            src={item.thumbnail}
                            alt={item.predictedClass}
                            className={classes.historyThumb}
                          />
                        )}
                        <Typography variant="h6" style={{ fontWeight: 700, marginTop: "10px", color: "#333" }}>
                          {getLocalizedClassName(item.predictedClass)}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          <strong>{historyLabels.confidenceLabel}:</strong> {(item.confidence * 100).toFixed(2)}%
                        </Typography>
                        <Typography variant="caption" color="textSecondary" style={{ display: "block", marginTop: "4px" }}>
                          <strong>{historyLabels.dateLabel}:</strong>{" "}
                          {new Date(item.timestamp).toLocaleString(isHindi ? "hi-IN" : "en-IN")}
                        </Typography>
                      </CardContent>
                      <Box px={2} pb={2} display="flex" justifyContent="space-between" style={{ gap: "8px" }}>
                        <Button
                          variant="contained"
                          color="secondary"
                          size="small"
                          onClick={() => handleViewHistoryItem(item)}
                        >
                          {historyLabels.viewDetails}
                        </Button>
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<DeleteIcon />}
                          onClick={() => handleDeleteHistoryItem(item.id)}
                        >
                          {historyLabels.deleteBtn}
                        </Button>
                      </Box>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}

            <Dialog open={clearDialogOpen} onClose={() => setClearDialogOpen(false)}>
              <DialogTitle>{historyLabels.confirmTitle}</DialogTitle>
              <DialogContent>
                <DialogContentText>{historyLabels.confirmBody}</DialogContentText>
              </DialogContent>
              <DialogActions>
                <Button onClick={() => setClearDialogOpen(false)} color="default">
                  {historyLabels.cancel}
                </Button>
                <Button onClick={handleConfirmClearHistory} color="secondary" variant="contained">
                  {historyLabels.confirmDelete}
                </Button>
              </DialogActions>
            </Dialog>
          </Box>
        ) : (
        <Grid
          className={classes.gridContainer}
          container
          direction="row"
          justifyContent="center"
          alignItems="center"
          spacing={2}
        >
          <Grid item xs={12}>
            <Card className={`${classes.imageCard} ${!image ? classes.imageCardEmpty : ''}`}>
              {image && <CardActionArea>
                <CardMedia
                  className={classes.media}
                  image={preview}
                  component="image"
                  title="Contemplative Reptile"
                />
              </CardActionArea>
              }
              {!image && <CardContent className={classes.content}>
                <DropzoneArea
                  key={language}
                  acceptedFiles={['image/*']}
                  dropzoneText={t.dropzoneText}
                  onChange={onSelectFile}
                />
              </CardContent>}
              {data && <CardContent className={classes.detail}>
                {data.status === "invalid" || data.status === "uncertain" ? (
                  <Typography
                    variant="subtitle1"
                    align="center"
                    style={{ color: "#b71c1c", fontWeight: 700, padding: "8px 12px" }}
                  >
                    {(data.messages && data.messages[language]) ||
                      (data.status === "uncertain" ? t.uncertainMessage : t.invalidImageMessage)}
                  </Typography>
                ) : (
                  <TableContainer component={Paper} className={classes.tableContainer}>
                    <Table className={classes.table} size="small" aria-label="simple table">
                      <TableHead className={classes.tableHead}>
                        <TableRow className={classes.tableRow}>
                          <TableCell className={classes.tableCell1}>{t.labelCol}</TableCell>
                          <TableCell align="right" className={classes.tableCell1}>{t.confidenceCol}</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody className={classes.tableBody}>
                        <TableRow className={classes.tableRow}>
                          <TableCell component="th" scope="row" className={classes.tableCell}>
                            {getLocalizedClassName(data.class)}
                          </TableCell>
                          <TableCell align="right" className={classes.tableCell}>{confidence}%</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </CardContent>}
              {isLoading && <CardContent className={classes.detail}>
                <CircularProgress color="secondary" className={classes.loader} />
                <Typography className={classes.title} variant="h6" noWrap>
                  {t.processing}
                </Typography>
              </CardContent>}
            </Card>
          </Grid>
          {data &&
            <Grid item className={classes.buttonGrid} >

              <ColorButton variant="contained" className={classes.clearButton} color="primary" component="span" size="large" onClick={clearData} startIcon={<Clear fontSize="large" />}>
                {t.clear}
              </ColorButton>
            </Grid>}
          {data && data.status === "valid" && (() => {
            const activeGuidance =
              (data.guidance && data.guidance.translations && data.guidance.translations[language]) ||
              data.guidance;
            const uiLabels = t.guidance;

            return (
              <Grid item xs={12}>
                <Card className={classes.guidanceCard}>
                  <CardContent>
                    {activeGuidance ? (
                      <React.Fragment>
                        <Box
                          display="flex"
                          flexWrap="wrap"
                          justifyContent="space-between"
                          alignItems="center"
                          style={{ gap: "8px", marginBottom: "6px" }}
                        >
                          <Box>
                            <Typography variant="h6" style={{ fontWeight: 700, color: "#333" }}>
                              {activeGuidance.condition} — {uiLabels.headerSuffix}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                              {activeGuidance.pathogen}
                            </Typography>
                          </Box>
                          <ButtonGroup size="small" aria-label="language toggle">
                            <Button
                              variant={language === "en" ? "contained" : "outlined"}
                              color={language === "en" ? "secondary" : "default"}
                              onClick={() => handleLanguageChange("en")}
                            >
                              English
                            </Button>
                            <Button
                              variant={language === "hi" ? "contained" : "outlined"}
                              color={language === "hi" ? "secondary" : "default"}
                              onClick={() => handleLanguageChange("hi")}
                            >
                              हिंदी
                            </Button>
                          </ButtonGroup>
                        </Box>

                        <Box className={classes.disclaimerBox}>
                          <Typography variant="caption" style={{ color: "#6d4c00", display: "block" }}>
                            {activeGuidance.disclaimer}
                          </Typography>
                        </Box>

                        <Tabs
                          value={activeTab}
                          onChange={(e, val) => setActiveTab(val)}
                          indicatorColor="secondary"
                          textColor="secondary"
                          variant="scrollable"
                          scrollButtons="auto"
                        >
                          <Tab label={uiLabels.symptoms} />
                          <Tab label={uiLabels.prevention} />
                          <Tab label={uiLabels.management} />
                          <Tab label={uiLabels.sources} />
                        </Tabs>

                        <Box pt={2}>
                          {activeTab === 0 && (
                            <ul className={classes.guidanceList}>
                              {activeGuidance.symptoms.map((item, idx) => (
                                <li key={idx}>
                                  <Typography variant="body2">{item}</Typography>
                                </li>
                              ))}
                            </ul>
                          )}
                          {activeTab === 1 && (
                            <ul className={classes.guidanceList}>
                              {activeGuidance.prevention.map((item, idx) => (
                                <li key={idx}>
                                  <Typography variant="body2">{item}</Typography>
                                </li>
                              ))}
                            </ul>
                          )}
                          {activeTab === 2 && (
                            <React.Fragment>
                              <ul className={classes.guidanceList}>
                                {activeGuidance.management.map((item, idx) => (
                                  <li key={idx}>
                                    <Typography variant="body2">{item}</Typography>
                                  </li>
                                ))}
                              </ul>
                              <Box mt={1.5} p={1.5} style={{ backgroundColor: "#f3f4f6", borderRadius: "6px" }}>
                                <Typography variant="subtitle2" style={{ fontWeight: 700 }}>
                                  {uiLabels.consultTitle}
                                </Typography>
                                <Typography variant="body2" color="textSecondary">
                                  {activeGuidance.when_to_consult}
                                </Typography>
                              </Box>
                            </React.Fragment>
                          )}
                          {activeTab === 3 && (
                            <ul className={classes.guidanceList}>
                              {activeGuidance.sources.map((src) => (
                                <li key={src.id} style={{ marginBottom: "6px" }}>
                                  <Typography variant="body2">
                                    <strong>[{src.id}] {src.organization}:</strong>{" "}
                                    <Link href={src.url} target="_blank" rel="noopener noreferrer">
                                      {src.title}
                                    </Link>
                                  </Typography>
                                </li>
                              ))}
                            </ul>
                          )}
                        </Box>
                      </React.Fragment>
                    ) : (
                      <Typography variant="body2" color="textSecondary">
                        {uiLabels.unavailable}
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            );
          })()}
          {storageWarningKey && (
            <Grid item xs={12}>
              <Typography variant="caption" style={{ color: "#fff", display: "block", textAlign: "center" }}>
                {t[storageWarningKey]}
              </Typography>
            </Grid>
          )}
        </Grid >
        )}
      </Container >
    </React.Fragment >
  );
};
