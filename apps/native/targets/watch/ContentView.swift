//
//  ContentView.swift
//  ConPaws
//
//  Created by Nathanial Henniges on 2026-11-23.
//  Copyright © 2026 MrDemonWolf, Inc. All rights reserved.
//

import SwiftUI

struct ContentView: View {
  @ObservedObject var store: WatchScheduleStore
  /// The panel the last tapped reminder named. See `WatchAppDelegate`.
  let reminders: WatchReminderOpener
  @Environment(\.scenePhase) private var scenePhase
  @State private var path: [WatchRoute] = []
  /// A tapped reminder whose panel the schedule does not hold yet. See
  /// `ConPawsPendingReminderTap`.
  @State private var waitingReminder: ConPawsPendingReminderTap?

  var body: some View {
    // NavigationStack OUTSIDE the TimelineView: with the stack inside, the
    // minute tick that changed the root branch (con started, snapshot
    // emptied) rebuilt the stack and popped the reader out of a detail
    // screen. `.everyMinute` aligns ticks to the minute boundary and is the
    // cadence the system throttles correctly in Always On.
    NavigationStack(path: $path) {
      TimelineView(WatchHomeSchedule(snapshot: store.displayedSnapshot)) { context in
        WatchRootView(
          snapshot: store.displayedSnapshot,
          now: context.date,
          isUsingSavedSchedule: store.isUsingSavedSchedule(at: context.date),
          snapshotDate: store.snapshotDate,
          downloadID: store.library.activeDownload?.id
        )
        // A newly chosen plan opens at its countdown, even if the old one
        // was scrolled all the way down to My Conventions.
        .id(store.library.selection)
      }
      // Registered once, outside the TimelineView closure. Each destination
      // runs its own minute timeline against the store, so a pushed screen
      // stays live without depending on the root re-creating it.
      .navigationDestination(for: WatchRoute.self) { route in
        WatchRouteView(store: store, route: route, path: $path)
      }
    }
    // Use the app language when synced, otherwise the Watch's preferred locale.
    .environment(\.locale, store.snapshot.locale)
    .environment(\.watchDownloadID, store.library.activeDownload?.id)
    .alert(store.libraryError ?? "", isPresented: Binding(
      get: { store.libraryError != nil },
      set: { if !$0 { store.libraryError = nil } }
    )) {
      if store.libraryError == store.snapshot.strings.library.loadError {
        Button(store.snapshot.strings.library.retry) { store.loadLibrary() }
      }
    }
    // A complication tap: the panel the card named, over the home screen, or
    // the home screen alone for a card without one. Without this the app came
    // forward on whatever screen it was last left on.
    .onOpenURL { url in
      guard let link = ConPawsWatchLink(url: url) else { return }
      // The newer tap wins over a reminder still waiting for its schedule.
      waitingReminder = nil
      path = WatchRoute.path(opening: link, in: store.displayedSnapshot)
    }
    // A tapped reminder: its panel, pushed over the home screen like a
    // complication's, with its room and live STARTS IN timer. `initial` too:
    // a tap that launched the app can land before this view first appears.
    .onChange(of: reminders.link, initial: true) {
      guard let link = reminders.take() else { return }
      // A panel the saved schedule does not hold may be in the one the phone
      // is about to deliver after a cold launch, so it waits briefly for
      // that, then leaves the app where it was.
      waitingReminder = ConPawsPendingReminderTap(link: link, tappedAt: .now)
      pushWaitingReminder()
    }
    .onChange(of: store.snapshot.generatedAtMs) {
      prune()
      pushWaitingReminder()
    }
    .onChange(of: store.library) { prune() }
    .onChange(of: scenePhase) { _, phase in
      // A reminder's moment has passed once the app leaves the screen, so a
      // schedule arriving in the background pushes nothing. Wrist-down in
      // Always On is `.inactive`, so a wait there carries on.
      if phase == .background { waitingReminder = nil }
    }
  }

  /// Pushes the waiting reminder's panel once the phone's schedule holds it,
  /// whichever plan the home screen shows. No timer is needed to give up: a
  /// schedule arriving after the patience runs out is turned away when it
  /// arrives.
  private func pushWaitingReminder() {
    switch waitingReminder?.outcome(in: store.snapshot, now: .now) {
    case .open(let opened):
      path = opened
      waitingReminder = nil
    case .drop:
      waitingReminder = nil
    case .wait, nil:
      break
    }
  }

  private func prune() {
    let pruned = WatchRoute.pruned(path, against: store.displayedSnapshot,
      phone: store.snapshot, library: store.library)
    if pruned != path { path = pruned }
  }
}

/// Minute ticks, plus a panel boundary that arrives sooner. Always On keeps
/// the minute cadence; the extra dates are only while the wrist is up.
private struct WatchHomeSchedule: TimelineSchedule {
  let snapshot: ConPawsSnapshot

  func entries(from startDate: Date, mode: TimelineScheduleMode) -> AnySequence<Date> {
    let allowBoundaries = mode != .lowFrequency
    return AnySequence(
      sequence(first: startDate) { previous in
        WatchHomeRefresh.nextDate(
          after: previous, snapshot: snapshot, allowBoundaries: allowBoundaries
        )
      }
    )
  }
}
