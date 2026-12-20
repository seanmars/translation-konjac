import {
  Action,
  ActionPanel,
  Alert,
  confirmAlert,
  getPreferenceValues,
  Icon,
  Keyboard,
  LaunchProps,
  List,
} from "@raycast/api";
import { showFailureToast } from "@raycast/utils";
import { useEffect, useRef, useState } from "react";
import { HistoryEntry, historyId, useHistory } from "./history";
import { getTranslator } from "./translators";

/** Markdown ignores single line breaks. Two trailing spaces keep the line breaks of the text. */
function toMarkdown(text: string): string {
  return text.replaceAll("\n", "  \n");
}

function matchesKeyword(entry: HistoryEntry, keyword: string): boolean {
  return entry.text.toLowerCase().includes(keyword) || entry.translation.toLowerCase().includes(keyword);
}

export default function Command(props: LaunchProps<{ arguments: Arguments.TranslateText }>) {
  const preferences = getPreferenceValues<Preferences>();
  const { targetLanguage } = preferences;
  const initialText = props.arguments.text?.trim() ?? "";

  const history = useHistory();
  const [searchText, setSearchText] = useState(initialText);
  const [isTranslating, setIsTranslating] = useState(false);

  const inputText = searchText.trim();
  const visibleEntries = history.entries.filter((entry) => matchesKeyword(entry, inputText.toLowerCase()));

  function isInHistory(text: string): boolean {
    return history.entries.some((entry) => entry.id === historyId(text, targetLanguage));
  }

  // The draft item lets the user translate the typed text. It is not necessary when history has the result.
  const showDraft = inputText !== "" && !history.isLoading && !isInHistory(inputText);

  async function translateAndSave(text: string) {
    if (isTranslating) return;

    setIsTranslating(true);
    try {
      const result = await getTranslator(preferences).translate({ text, targetLanguage });
      await history.add({
        id: historyId(text, targetLanguage),
        text,
        translation: result.text,
        detectedSourceLanguage: result.detectedSourceLanguage,
        targetLanguage,
        createdAt: Date.now(),
      });
    } catch (error) {
      await showFailureToast(error, { title: "Translation failed" });
    } finally {
      setIsTranslating(false);
    }
  }

  // Text from the command argument is translated one time, after history is loaded.
  const didTranslateArgument = useRef(false);
  useEffect(() => {
    if (history.isLoading || didTranslateArgument.current) return;
    didTranslateArgument.current = true;
    if (initialText !== "" && !isInHistory(initialText)) {
      translateAndSave(initialText);
    }
  }, [history.isLoading]);

  async function clearHistory() {
    const isConfirmed = await confirmAlert({
      title: "Clear History?",
      message: "This removes all saved translations.",
      primaryAction: { title: "Clear", style: Alert.ActionStyle.Destructive },
    });
    if (isConfirmed) {
      await history.clear();
    }
  }

  return (
    <List
      isLoading={history.isLoading || isTranslating}
      isShowingDetail={showDraft || visibleEntries.length > 0}
      filtering={false}
      searchText={searchText}
      onSearchTextChange={setSearchText}
      searchBarPlaceholder="Type text, then press Enter to translate"
    >
      <List.EmptyView icon={Icon.Globe} title="Type text, then press Enter to translate" />

      {showDraft && (
        <List.Item
          id="draft"
          icon={Icon.Globe}
          title={inputText}
          detail={<List.Item.Detail markdown={isTranslating ? "Translating..." : "Press **Enter** to translate."} />}
          actions={
            <ActionPanel>
              <Action title="Translate" icon={Icon.Globe} onAction={() => translateAndSave(inputText)} />
            </ActionPanel>
          }
        />
      )}

      <List.Section title="History">
        {visibleEntries.map((entry) => (
          <List.Item
            key={entry.id}
            id={entry.id}
            icon={Icon.Clock}
            title={entry.text}
            detail={
              <List.Item.Detail
                markdown={`${toMarkdown(entry.translation)}\n\n---\n\n${toMarkdown(entry.text)}`}
                metadata={
                  <List.Item.Detail.Metadata>
                    <List.Item.Detail.Metadata.Label title="Detected Language" text={entry.detectedSourceLanguage} />
                    <List.Item.Detail.Metadata.Label title="Target Language" text={entry.targetLanguage} />
                    <List.Item.Detail.Metadata.Label
                      title="Translated At"
                      text={new Date(entry.createdAt).toLocaleString()}
                    />
                  </List.Item.Detail.Metadata>
                }
              />
            }
            actions={
              <ActionPanel>
                <Action.CopyToClipboard title="Copy Translation" content={entry.translation} />
                <Action.CopyToClipboard title="Copy Original Text" content={entry.text} />
                <Action
                  title="Remove from History"
                  icon={Icon.Trash}
                  style={Action.Style.Destructive}
                  shortcut={Keyboard.Shortcut.Common.Remove}
                  onAction={() => history.remove(entry.id)}
                />
                <Action
                  title="Clear History"
                  icon={Icon.Trash}
                  style={Action.Style.Destructive}
                  shortcut={Keyboard.Shortcut.Common.RemoveAll}
                  onAction={clearHistory}
                />
              </ActionPanel>
            }
          />
        ))}
      </List.Section>
    </List>
  );
}
